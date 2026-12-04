<?php

declare(strict_types=1);

namespace Myca\Core\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Core\ViewModel\AccountOverview as AccountOverviewViewModel;

/**
 * MycaAccountOverview.recent_orders : tableau « Mes commandes (30 derniers jours) ». Le parent a déjà vérifié le jeton.
 */
class RecentOrders implements ResolverInterface
{
    public function __construct(
        private readonly AccountOverviewViewModel $overview,
        private readonly OrderPresenter $presenter
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $days = max(1, min(365, (int) ($args['days'] ?? 30)));
        $limit = max(1, min(50, (int) ($args['limit'] ?? 5)));

        return array_map(
            fn ($order) => $this->presenter->present($order),
            $this->overview->getRecentOrders($days, $limit)
        );
    }
}
