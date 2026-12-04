<?php

declare(strict_types=1);

namespace Myca\Loyalty\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Magento\Store\Model\StoreManagerInterface;
use Myca\Loyalty\Model\Config;

/**
 * Query.mycaLoyaltyEnabled : drapeau public de configuration (aucune donnée client).
 */
class Enabled implements ResolverInterface
{
    public function __construct(
        private readonly Config $config,
        private readonly StoreManagerInterface $storeManager
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        return $this->config->isEnabled((int) $this->storeManager->getWebsite()->getId());
    }
}
