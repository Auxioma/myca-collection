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
 * Mutation.mycaPartnerSaveSalePrices : grille de prix de vente HT, réservée au titulaire du compte boutique.
 */
class SavePrices implements ResolverInterface
{
    public function __construct(
        private readonly PartnerAccess $access,
        private readonly SalesActions $actions
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $partner = $this->access->requireActivePartner($context);
        $prices = [];
        foreach ((array) ($args['prices'] ?? []) as $row) {
            $prices[(int) ($row['product_id'] ?? 0)] = (string) ($row['price'] ?? '');
        }
        try {
            return ['message' => $this->actions->savePrices($partner, (int) $context->getUserId(), $prices)];
        } catch (LocalizedException $e) {
            throw new GraphQlInputException(__($e->getMessage()));
        }
    }
}
