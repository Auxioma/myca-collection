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
use Myca\Rma\Model\StatusFlow;

/**
 * Mutation.mycaCustomerReturnAction / mycaGuestReturnAction / mycaPartnerReturnAction : annuler, signaler l'envoi,
 * écrire au service client ; pour la boutique, déclarer le remboursement de son client (dropshipping).
 * Mêmes actions que Controller\Voir\Action et Controller\Retours\Action.
 */
class ReturnAction implements ResolverInterface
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
        $rma = $this->scope->rma($who, (int) ($input['id'] ?? 0));
        $isPartner = $who['mode'] === Presenter::MODE_PARTNER;
        $authorType = $this->scope->authorType($who);
        $author = $this->scope->authorName($who);
        try {
            match ((string) ($input['action'] ?? '')) {
                'annuler' => $this->rmaManagement->changeStatus($rma, StatusFlow::CANCELED, StatusFlow::ACTOR_REQUESTER, $authorType, $author),
                'expedie' => $this->rmaManagement->changeStatus($rma, StatusFlow::IN_TRANSIT, StatusFlow::ACTOR_REQUESTER, $authorType, $author),
                'client-rembourse' => $isPartner
                    ? $this->rmaManagement->declarePartnerRefund($rma, $author)
                    : throw new LocalizedException(__('Action inconnue.')),
                'message' => $this->rmaManagement->addMessage($rma, $authorType, $author, (string) ($input['message'] ?? '')),
                default => throw new LocalizedException(__('Action inconnue.')),
            };
        } catch (LocalizedException $e) {
            throw new GraphQlInputException(__($e->getMessage()), $e);
        }

        return [
            'id' => (int) $rma->getId(),
            'increment_id' => $rma->getIncrementId(),
            'message' => $isPartner
                ? (string) __('La demande %1 est à jour.', $rma->getIncrementId())
                : (string) __('Votre demande %1 est à jour.', $rma->getIncrementId()),
        ];
    }
}
