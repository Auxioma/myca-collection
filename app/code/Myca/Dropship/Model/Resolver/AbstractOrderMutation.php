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
 * Étapes 1 à 3 de M17, comme les actions JSON de la page Hyvä (Controller/Commander/AbstractJson) :
 * réponse { ok, message, state } avec l'état à jour, y compris quand l'action est refusée.
 */
abstract class AbstractOrderMutation implements ResolverInterface
{
    public function __construct(
        protected readonly PartnerAccess $access,
        protected readonly PartnerOrderService $service,
        protected readonly StateFormatter $stateFormatter,
        protected readonly LoggerInterface $logger
    ) {
    }

    /**
     * @param array<string, mixed> $args
     * @throws LocalizedException
     */
    abstract protected function apply(array $args): ?string;

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $this->access->requireActivePartner($context);
        try {
            $message = $this->apply($args ?? []);

            return ['ok' => true, 'message' => $message, 'state' => $this->state()];
        } catch (LocalizedException $e) {
            return ['ok' => false, 'message' => $e->getMessage(), 'state' => $this->state()];
        } catch (\Throwable $e) {
            $this->logger->error('Myca_Dropship M17 (GraphQL) : ' . $e->getMessage(), ['exception' => $e]);

            return ['ok' => false, 'message' => (string) __('Une erreur est survenue. Réessayez ou contactez le Service Partenaire.'), 'state' => null];
        }
    }

    /**
     * @return array<string, mixed>|null
     */
    private function state(): ?array
    {
        try {
            return $this->stateFormatter->format($this->service->getState());
        } catch (LocalizedException) {
            return null;
        }
    }
}
