<?php

declare(strict_types=1);

namespace Myca\Rma\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Rma\Model\GraphQl\Presenter;
use Myca\Rma\Model\GraphQl\Scope;
use Myca\Rma\ViewModel\Returns;

/**
 * Query.mycaPartnerReturns : page « Retours & SAV » de la boutique active (indicateurs, filtres, tableau, détail).
 */
class PartnerReturns implements ResolverInterface
{
    public function __construct(
        private readonly Scope $scope,
        private readonly Presenter $presenter,
        private readonly Returns $returns
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $who = $this->scope->guard(Presenter::MODE_PARTNER, $context);

        return $this->presenter->partnerPage(
            $this->returns->getPartnerRmas((int) $who['partner_id']),
            (string) ($args['filtre'] ?? 'toutes'),
            (string) ($args['periode'] ?? 'tout'),
            (string) ($args['q'] ?? ''),
            (int) ($args['demande'] ?? 0)
        );
    }
}
