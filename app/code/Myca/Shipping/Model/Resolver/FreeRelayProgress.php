<?php

declare(strict_types=1);

namespace Myca\Shipping\Model\Resolver;

use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Magento\Quote\Model\Quote;
use Myca\Shipping\ViewModel\FreeRelayProgress as FreeRelayProgressViewModel;

/**
 * Champ Cart.myca_free_relay : progression vers le point relais offert, pour le panier du front headless.
 */
class FreeRelayProgress implements ResolverInterface
{
    public function __construct(
        private readonly FreeRelayProgressViewModel $progress
    ) {
    }

    /**
     * @return array{threshold: float, eligible: float, remaining: float, reached: bool, percent: int}|null
     */
    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null): ?array
    {
        $quote = $value['model'] ?? null;
        if (!$quote instanceof Quote) {
            throw new LocalizedException(__('"model" value should be specified'));
        }
        $progress = $this->progress->forQuote($quote);

        return $progress['threshold'] > 0 ? $progress : null;
    }
}
