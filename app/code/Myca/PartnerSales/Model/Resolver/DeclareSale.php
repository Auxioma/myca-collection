<?php

declare(strict_types=1);

namespace Myca\PartnerSales\Model\Resolver;

use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Exception\GraphQlInputException;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Partner\Model\GraphQl\PartnerAccess;
use Myca\PartnerSales\Model\SalesActions;

/**
 * Mutation.mycaPartnerDeclareSale : prix de vente HT d'une commande en dropshipping (vide = retour à la grille).
 */
class DeclareSale implements ResolverInterface
{
    public function __construct(
        private readonly PartnerAccess $access,
        private readonly SalesActions $actions
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $partner = $this->access->requireActivePartner($context);
        try {
            return ['message' => $this->actions->declareSale($partner, (int) ($args['order_id'] ?? 0), (string) ($args['amount'] ?? ''))];
        } catch (LocalizedException $e) {
            throw new GraphQlInputException(__($e->getMessage()));
        }
    }
}
