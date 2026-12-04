<?php

declare(strict_types=1);

namespace Myca\Dropship\Model\Resolver;

use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Dropship\Model\PartnerOrderService;
use Myca\Partner\Model\GraphQl\PartnerAccess;
use Psr\Log\LoggerInterface;

/**
 * Mutation.mycaPartnerOrderPlace — étape 4 : contrôles, paiement, création de la commande (Controller/Commander/Valider).
 */
class PlaceOrder implements ResolverInterface
{
    public function __construct(
        private readonly PartnerAccess $access,
        private readonly PartnerOrderService $service,
        private readonly StateFormatter $stateFormatter,
        private readonly LoggerInterface $logger
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $this->access->requireActivePartner($context);
        try {
            ['order' => $order, 'redirect_url' => $paymentUrl] = $this->service->place(
                (string) ($args['payment_method'] ?? ''),
                (bool) ($args['terms'] ?? false)
            );

            return [
                'ok' => true,
                'order_number' => (string) $order->getIncrementId(),
                'redirect_url' => $paymentUrl !== '' ? $paymentUrl : null,
                'message' => (string) __(
                    'Commande n° %1 enregistrée. Elle sera préparée dès la réception de votre paiement ; suivez-la dans « Mes commandes ».',
                    $order->getIncrementId()
                ),
                'state' => null,
            ];
        } catch (LocalizedException $e) {
            $message = $e->getMessage();
        } catch (\Throwable $e) {
            $this->logger->error('Myca_Dropship validation M17 (GraphQL) : ' . $e->getMessage(), ['exception' => $e]);
            $message = (string) __('La commande n’a pas pu être créée. Réessayez ou contactez le Service Partenaire.');
        }
        try {
            $state = $this->stateFormatter->format($this->service->getState());
        } catch (\Throwable) {
            $state = null;
        }

        return ['ok' => false, 'order_number' => null, 'redirect_url' => null, 'message' => $message, 'state' => $state];
    }
}
