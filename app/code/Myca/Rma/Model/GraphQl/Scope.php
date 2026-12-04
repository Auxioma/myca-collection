<?php

declare(strict_types=1);

namespace Myca\Rma\Model\GraphQl;

use Magento\Framework\GraphQl\Exception\GraphQlAuthorizationException;
use Magento\Framework\GraphQl\Exception\GraphQlInputException;
use Magento\Framework\GraphQl\Exception\GraphQlNoSuchEntityException;
use Magento\GraphQl\Model\Query\ContextInterface;
use Magento\Sales\Model\Order;
use Myca\Partner\Model\GraphQl\PartnerAccess;
use Myca\Rma\Model\RequesterAccess;
use Myca\Rma\Model\RmaManagement;
use Myca\Rma\Model\Rma;

/**
 * Qui demande, pour les résolveurs GraphQL des retours :
 * - customer : client du jeton (sinon GraphQlAuthorizationException), ses achats en ligne uniquement ;
 * - guest : client sans compte, commande identifiée par référence + e-mail + nom (argument « guest ») ;
 * - partner : boutique active du client du jeton (PartnerAccess), ses commandes et demandes uniquement.
 */
class Scope
{
    public function __construct(
        private readonly RequesterAccess $access,
        private readonly PartnerAccess $partnerAccess
    ) {
    }

    /**
     * Contrôle d'accès commun ; renvoie l'identité du demandeur.
     *
     * @param ContextInterface $context
     * @param array<string, mixed>|null $guest
     * @return array{mode: string, customer_id: ?int, partner_id: ?int, guest_order: ?Order}
     */
    public function guard(string $mode, $context, ?array $guest = null): array
    {
        return match ($mode) {
            Presenter::MODE_PARTNER => [
                'mode' => $mode,
                'customer_id' => (int) $context->getUserId(),
                'partner_id' => (int) $this->partnerAccess->requireActivePartner($context)->getId(),
                'guest_order' => null,
            ],
            Presenter::MODE_GUEST => [
                'mode' => $mode,
                'customer_id' => null,
                'partner_id' => null,
                'guest_order' => $this->guestOrder($guest),
            ],
            default => [
                'mode' => Presenter::MODE_CUSTOMER,
                'customer_id' => $this->requireCustomer($context),
                'partner_id' => null,
                'guest_order' => null,
            ],
        };
    }

    /**
     * @param ContextInterface $context
     */
    private function requireCustomer($context): int
    {
        if ($context->getExtensionAttributes()->getIsCustomer() !== true || (int) $context->getUserId() <= 0) {
            throw new GraphQlAuthorizationException(__('The current customer isn\'t authorized.'));
        }

        return (int) $context->getUserId();
    }

    /**
     * @param array<string, mixed>|null $guest
     */
    private function guestOrder(?array $guest): Order
    {
        $order = $this->access->getGuestOrderByCredentials(
            (string) ($guest['order_number'] ?? ''),
            (string) ($guest['email'] ?? ''),
            (string) ($guest['lastname'] ?? '')
        );
        if ($order === null) {
            throw new GraphQlInputException(__('Aucune commande ne correspond à ces informations. Vérifiez la référence, le nom et l’adresse e-mail.'));
        }

        return $order;
    }

    /**
     * Commande accessible au demandeur, par identifiant ou par référence.
     *
     * @param array{mode: string, customer_id: ?int, partner_id: ?int, guest_order: ?Order} $who
     */
    public function order(array $who, ?int $orderId, ?string $number): Order
    {
        if ($who['mode'] === Presenter::MODE_GUEST) {
            return $who['guest_order'];
        }
        $orderId = (int) $orderId ?: $this->access->getOrderIdByIncrementId((string) $number);
        $order = $who['mode'] === Presenter::MODE_PARTNER
            ? $this->access->getPartnerOrder($orderId)
            : $this->access->getOrderOfCustomer((int) $who['customer_id'], $orderId);
        if ($order === null) {
            throw new GraphQlNoSuchEntityException(
                $who['mode'] === Presenter::MODE_PARTNER ? __('Choisissez une commande de votre boutique.') : __('Cette commande est introuvable.')
            );
        }

        return $order;
    }

    /**
     * @param array{mode: string, customer_id: ?int, partner_id: ?int, guest_order: ?Order} $who
     */
    public function rma(array $who, int $rmaId): Rma
    {
        $rma = match ($who['mode']) {
            Presenter::MODE_PARTNER => $this->access->getPartnerRma($rmaId),
            Presenter::MODE_GUEST => $this->access->getRmaOfGuestOrder($who['guest_order'], $rmaId),
            default => $this->access->getRmaOfCustomer((int) $who['customer_id'], $rmaId),
        };
        if ($rma === null) {
            throw new GraphQlNoSuchEntityException(__('Cette demande est introuvable.'));
        }

        return $rma;
    }

    public function authorType(array $who): string
    {
        return $who['mode'] === Presenter::MODE_PARTNER ? RmaManagement::AUTHOR_PARTNER : RmaManagement::AUTHOR_CUSTOMER;
    }

    public function authorName(array $who, ?Order $order = null): string
    {
        return $this->access->getAuthorName($who['mode'] === Presenter::MODE_GUEST ? $who['guest_order'] : $order);
    }
}
