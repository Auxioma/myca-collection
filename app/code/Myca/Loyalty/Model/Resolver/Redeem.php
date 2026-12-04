<?php

declare(strict_types=1);

namespace Myca\Loyalty\Model\Resolver;

use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Exception\GraphQlAuthorizationException;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Core\Model\CurrentCustomer;
use Myca\Loyalty\Model\LoyaltyService;
use Myca\Loyalty\ViewModel\Program;

/**
 * Mutation.mycaRedeemLoyaltyPoints : bon d'achat à partir des points du client connecté (mêmes règles que
 * fidelite/index/utiliser).
 */
class Redeem implements ResolverInterface
{
    public function __construct(
        private readonly CurrentCustomer $currentCustomer,
        private readonly LoyaltyService $loyaltyService,
        private readonly Program $program
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        if ($context->getExtensionAttributes()->getIsCustomer() !== true || !$this->currentCustomer->isLoggedIn()) {
            throw new GraphQlAuthorizationException(__('The current customer isn\'t authorized.'));
        }
        if (!$this->program->isAvailable()) {
            return ['success' => false, 'message' => (string) __('Le programme fidélité n’est pas disponible.'), 'code' => null];
        }
        try {
            $voucher = $this->loyaltyService->redeem((int) $this->currentCustomer->getId(), (int) ($args['points'] ?? 0));
        } catch (LocalizedException $e) {
            return ['success' => false, 'message' => $e->getMessage(), 'code' => null];
        }

        return [
            'success' => true,
            'message' => (string) __(
                'Votre bon d’achat de %1 est prêt : saisissez le code %2 dans votre panier. Il est utilisable une fois, sur votre compte.',
                $this->program->formatPrice((float) $voucher['amount']),
                $voucher['code']
            ),
            'code' => (string) $voucher['code'],
        ];
    }
}
