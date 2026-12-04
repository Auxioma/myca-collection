<?php

declare(strict_types=1);

namespace Myca\Rma\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Rma\Model\GraphQl\Presenter;
use Myca\Rma\Model\GraphQl\Scope;
use Myca\Rma\Model\ResourceModel\Rma\CollectionFactory;
use Myca\Rma\Model\Rma;
use Myca\Rma\ViewModel\Returns;

/**
 * Query.mycaCustomerReturns (demandes du client du jeton) et Query.mycaGuestReturns (demandes de la commande sans
 * compte identifiée). Le mode est fixé par di.xml.
 */
class ReturnList implements ResolverInterface
{
    public function __construct(
        private readonly Scope $scope,
        private readonly Presenter $presenter,
        private readonly Returns $returns,
        private readonly CollectionFactory $collectionFactory,
        private readonly string $mode = Presenter::MODE_CUSTOMER
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $who = $this->scope->guard($this->mode, $context, $args['guest'] ?? null);
        if ($who['mode'] === Presenter::MODE_GUEST) {
            /** @var Rma[] $rmas */
            $rmas = array_values($this->collectionFactory->create()
                ->addFieldToFilter('order_id', ['eq' => (int) $who['guest_order']->getId()])
                ->addFieldToFilter('partner_id', ['null' => true])
                ->setOrder('rma_id', 'DESC')
                ->getItems());
        } else {
            $rmas = $this->returns->getCustomerRmas((int) $who['customer_id']);
        }

        return array_map(fn (Rma $rma) => $this->presenter->row($rma, $who['mode']), $rmas);
    }
}
