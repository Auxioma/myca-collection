<?php

declare(strict_types=1);

namespace Myca\Rma\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Exception\GraphQlInputException;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Rma\Model\GraphQl\Presenter;
use Myca\Rma\Model\GraphQl\Scope;
use Myca\Rma\Model\OrderEligibility;
use Myca\Rma\Model\ReturnPolicy;

/**
 * Query.mycaCustomerReturnForm / mycaGuestReturnForm / mycaPartnerReturnForm : « Demander un retour » d'une commande.
 */
class ReturnForm implements ResolverInterface
{
    public function __construct(
        private readonly Scope $scope,
        private readonly Presenter $presenter,
        private readonly OrderEligibility $eligibility,
        private readonly string $mode = Presenter::MODE_CUSTOMER
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $who = $this->scope->guard($this->mode, $context, $args['guest'] ?? null);
        $order = $this->scope->order($who, isset($args['order_id']) ? (int) $args['order_id'] : null, $args['order_number'] ?? null);
        if ($who['mode'] !== Presenter::MODE_PARTNER && $this->eligibility->getOrigin($order) !== ReturnPolicy::ORIGIN_ONLINE) {
            throw new GraphQlInputException(__('Cette commande a été passée par une boutique partenaire : la demande se dépose depuis l’espace partenaire.'));
        }

        return $this->presenter->form($order, $who['mode']);
    }
}
