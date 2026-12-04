<?php

declare(strict_types=1);

namespace Myca\Catalog\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Magento\Quote\Model\Quote\Item;
use Myca\Catalog\ViewModel\StockLevel;

/**
 * Champ CartItemInterface.myca_low_stock_qty : « Plus que N en stock » sur une ligne du panier du front headless.
 * La référence est celle de la variante choisie (SKU de la ligne).
 */
class CartItemLowStock implements ResolverInterface
{
    public function __construct(
        private readonly StockLevel $stockLevel
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null): ?int
    {
        $item = $value['model'] ?? null;
        if (!$item instanceof Item) {
            return null;
        }

        return $this->stockLevel->getLowStockQty((string) $item->getSku());
    }
}
