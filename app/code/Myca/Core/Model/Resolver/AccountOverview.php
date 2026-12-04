<?php

declare(strict_types=1);

namespace Myca\Core\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Exception\GraphQlAuthorizationException;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Core\Model\CurrentCustomer;
use Myca\Core\ViewModel\AccountOverview as AccountOverviewViewModel;

/**
 * Query.mycaAccountOverview : statut et compteurs du tableau de bord client (M28), comme la page Hyvä.
 * last_order et recent_orders ont leurs propres résolveurs : l'en-tête du front ne lit que le nom et le statut.
 */
class AccountOverview implements ResolverInterface
{
    public function __construct(
        private readonly CurrentCustomer $currentCustomer,
        private readonly AccountOverviewViewModel $overview
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        if ($context->getExtensionAttributes()->getIsCustomer() !== true || !$this->currentCustomer->isLoggedIn()) {
            throw new GraphQlAuthorizationException(__('The current customer isn\'t authorized.'));
        }
        $fields = array_keys($info->getFieldSelection(1));
        $needsOrders = (bool) array_intersect($fields, ['orders_count', 'orders_in_progress']);

        return [
            'customer_name' => $this->currentCustomer->getName(),
            'group_label' => $this->overview->getGroupLabel(),
            'orders_count' => $needsOrders ? count($this->overview->getOrders()) : 0,
            'orders_in_progress' => $needsOrders ? $this->overview->countOrdersInProgress() : 0,
        ];
    }
}
