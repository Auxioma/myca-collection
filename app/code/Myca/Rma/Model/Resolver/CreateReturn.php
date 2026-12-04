<?php

declare(strict_types=1);

namespace Myca\Rma\Model\Resolver;

use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Exception\GraphQlInputException;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Rma\Model\GraphQl\Presenter;
use Myca\Rma\Model\GraphQl\Scope;
use Myca\Rma\Model\RmaManagement;

/**
 * Mutation.mycaCreateCustomerReturn / mycaCreateGuestReturn / mycaCreatePartnerReturn. Les règles (délai, quantités,
 * origine, motif) sont vérifiées par RmaManagement, comme pour les formulaires Hyvä.
 */
class CreateReturn implements ResolverInterface
{
    public function __construct(
        private readonly Scope $scope,
        private readonly RmaManagement $rmaManagement,
        private readonly string $mode = Presenter::MODE_CUSTOMER
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $input = (array) ($args['input'] ?? []);
        $who = $this->scope->guard($this->mode, $context, $input['guest'] ?? null);
        $order = $this->scope->order($who, isset($input['order_id']) ? (int) $input['order_id'] : null, $input['order_number'] ?? null);
        $qtys = [];
        $wishes = [];
        foreach ((array) ($input['items'] ?? []) as $item) {
            $itemId = (int) ($item['order_item_id'] ?? 0);
            $qtys[$itemId] = (float) ($item['qty'] ?? 0);
            if (isset($item['exchange_wish'])) {
                $wishes[$itemId] = (string) $item['exchange_wish'];
            }
        }
        $isPartner = $who['mode'] === Presenter::MODE_PARTNER;
        try {
            $rma = $this->rmaManagement->create(
                $order,
                (string) ($input['type'] ?? ''),
                (string) ($input['reason'] ?? ''),
                $qtys,
                $wishes,
                (string) ($input['comment'] ?? ''),
                $this->scope->authorType($who),
                $this->scope->authorName($who, $order),
                $who['customer_id'],
                $isPartner && !empty($input['origin']) ? (string) $input['origin'] : null
            );
        } catch (LocalizedException $e) {
            throw new GraphQlInputException(__($e->getMessage()), $e);
        }

        return [
            'id' => (int) $rma->getId(),
            'increment_id' => $rma->getIncrementId(),
            'message' => $isPartner
                ? (string) __('La demande %1 est enregistrée.', $rma->getIncrementId())
                : (string) __('Votre demande %1 est enregistrée. Nous l’examinons et vous envoyons les instructions de retour.', $rma->getIncrementId()),
        ];
    }
}
