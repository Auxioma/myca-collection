<?php

declare(strict_types=1);

namespace Myca\Passport\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Passport\Model\GraphQl\CustomerGuard;
use Myca\Passport\Model\GraphQl\ProductImage;
use Myca\Passport\Model\PassportManagement;
use Myca\Passport\ViewModel\Passport as PassportViewModel;

/**
 * Query.mycaMyPassports : « Mes passeports MYCA » du client connecté.
 */
class MyPassports implements ResolverInterface
{
    public function __construct(
        private readonly CustomerGuard $guard,
        private readonly PassportViewModel $view,
        private readonly ProductImage $productImage
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $this->guard->requireCustomerId($context);

        return array_map(function (array $passport): array {
            $product = $this->view->getProduct(['product_id' => $passport['product_id']]);
            $active = $passport['status'] === PassportManagement::STATUS_ACTIVE;

            return [
                'id' => (int) $passport['passport_id'],
                'token' => (string) $passport['token'],
                'title' => (string) ($passport['variant_label'] ?: ($product ? $product->getName() : '')),
                'lot_label' => (string) __('Lot %1', $passport['lot_code']),
                'active' => $active,
                'status_label' => $active ? (string) __('Passeport actif') : (string) __('Révoqué'),
                'image_url' => $this->productImage->getUrl($product),
            ];
        }, $this->view->getOwned());
    }
}
