<?php
declare(strict_types=1);

namespace Myca\Catalog\Model\Resolver;

use Magento\Catalog\Model\Product\Attribute\Source\Status;
use Magento\Catalog\Model\Product\Visibility;
use Magento\Catalog\Model\ResourceModel\Product\CollectionFactory;
use Magento\CatalogInventory\Helper\Stock;
use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;

/**
 * Sélections de produits de la page d'accueil pour le front headless : best-sellers (attribut myca_best_seller)
 * ou nouveautés (date de création décroissante). Renvoie des SKU, que le front charge ensuite avec products().
 */
class ProductSelection implements ResolverInterface
{
    public function __construct(
        private readonly CollectionFactory $collectionFactory,
        private readonly Visibility $visibility,
        private readonly Stock $stock,
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null): array
    {
        $size = max(1, min(24, (int) ($args['pageSize'] ?? 4)));
        $storeId = (int) $context->getExtensionAttributes()->getStore()->getId();

        $collection = $this->collectionFactory->create()
            ->setStoreId($storeId)
            ->addStoreFilter($storeId)
            ->addAttributeToFilter('status', Status::STATUS_ENABLED)
            ->setVisibility($this->visibility->getVisibleInCatalogIds());
        $this->stock->addInStockFilterToCollection($collection);

        if (($args['type'] ?? 'NEW') === 'BEST_SELLERS') {
            $collection->addAttributeToFilter('myca_best_seller', 1)->setOrder('sku', 'ASC');
        } else {
            $collection->setOrder('created_at', 'DESC')->setOrder('entity_id', 'DESC');
        }
        $collection->setPageSize($size)->setCurPage(1);

        return array_values(array_map(static fn ($p) => (string) $p->getSku(), $collection->getItems()));
    }
}
