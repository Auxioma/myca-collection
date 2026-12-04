<?php

declare(strict_types=1);

namespace Myca\Rma\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Rma\Model\GraphQl\Presenter;
use Myca\Rma\Model\GraphQl\Scope;

/**
 * Query.mycaCustomerReturn / mycaGuestReturn / mycaPartnerReturn : détail d'une demande du demandeur.
 */
class ReturnDetail implements ResolverInterface
{
    public function __construct(
        private readonly Scope $scope,
        private readonly Presenter $presenter,
        private readonly string $mode = Presenter::MODE_CUSTOMER
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $who = $this->scope->guard($this->mode, $context, $args['guest'] ?? null);

        return $this->presenter->detail($this->scope->rma($who, (int) ($args['id'] ?? 0)), $who['mode']);
    }
}
