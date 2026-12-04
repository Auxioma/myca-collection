<?php

declare(strict_types=1);

namespace Myca\Passport\Model\GraphQl;

use Magento\Catalog\Api\ProductRepositoryInterface;
use Magento\Catalog\Model\Product;
use Magento\Catalog\Model\Product\ImageFactory;
use Magento\Framework\Exception\NoSuchEntityException;

/**
 * URL d'image produit côté GraphQL : le helper d'images du thème (Hyvä) n'a pas de configuration de vue dans
 * l'aire graphql ; on fait comme les résolveurs du catalogue (image d'origine, null sans image).
 */
class ProductImage
{
    public function __construct(
        private readonly ImageFactory $imageFactory,
        private readonly ProductRepositoryInterface $productRepository
    ) {
    }

    public function getUrl(?Product $product, string $type = 'small_image'): ?string
    {
        $path = $product === null ? '' : (string) $product->getData($type);
        if ($path === '' || $path === 'no_selection') {
            return null;
        }
        $image = $this->imageFactory->create();
        $image->setDestinationSubdir($type)->setBaseFile($path);

        return $image->isBaseFilePlaceholder() ? null : $image->getUrl();
    }

    public function getUrlById(int $productId, string $type = 'small_image'): ?string
    {
        try {
            $product = $this->productRepository->getById($productId);
        } catch (NoSuchEntityException) {
            return null;
        }

        return $product instanceof Product ? $this->getUrl($product, $type) : null;
    }
}
