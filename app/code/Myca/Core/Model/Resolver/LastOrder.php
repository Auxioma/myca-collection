<?php

declare(strict_types=1);

namespace Myca\Core\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Core\ViewModel\AccountOverview as AccountOverviewViewModel;

/**
 * MycaAccountOverview.last_order : « Ma dernière commande » et « Suivi de ma commande ». Le parent a déjà vérifié le jeton.
 */
class LastOrder implements ResolverInterface
{
    public function __construct(
        private readonly AccountOverviewViewModel $overview,
        private readonly OrderPresenter $presenter
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $order = $this->overview->getLastOrder();

        return $order ? $this->presenter->present($order) : null;
    }
}
