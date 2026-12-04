<?php

declare(strict_types=1);

namespace Myca\Rma\Model;

use Magento\Framework\App\RequestInterface;
use Magento\Framework\Exception\NoSuchEntityException;
use Magento\Framework\Registry;
use Magento\Sales\Api\OrderRepositoryInterface;
use Magento\Sales\Helper\Guest as GuestHelper;
use Magento\Sales\Model\Order;
use Magento\Sales\Model\OrderFactory;
use Myca\Core\Model\CurrentCustomer;
use Myca\Partner\Model\CurrentPartner;
use Myca\Partner\Model\PartnerData;
use Myca\Rma\Model\ResourceModel\Rma as RmaResource;

/**
 * Qui peut voir quoi :
 * - le client connecté, ses propres commandes ;
 * - le client sans compte, la commande retrouvée par le formulaire « Suivre ma commande » (référence, nom, e-mail) ;
 * - la boutique, les commandes et demandes de sa boutique seulement (cloisonnement Myca_Partner).
 * Le client connecté est lu par CurrentCustomer : session (pages Magento) ou jeton (GraphQL, front Next.js).
 * Sans compte, le front Next.js identifie la commande par sa référence, l'e-mail et le nom (getGuestOrderByCredentials).
 */
class RequesterAccess
{
    /** @var array<int, Order|null> */
    private array $customerOrders = [];

    public function __construct(
        private readonly CurrentCustomer $currentCustomer,
        private readonly CurrentPartner $currentPartner,
        private readonly PartnerData $partnerData,
        private readonly OrderRepositoryInterface $orderRepository,
        private readonly GuestHelper $guestHelper,
        private readonly Registry $registry,
        private readonly RmaFactory $rmaFactory,
        private readonly RmaResource $rmaResource,
        private readonly OrderFactory $orderFactory
    ) {
    }

    /**
     * Commande du client connecté, ou commande invité validée par le cookie Magento du formulaire de suivi.
     */
    public function getCustomerOrder(RequestInterface $request, int $orderId): ?Order
    {
        // Le contrôle invité enregistre la commande dans le registre : il ne peut être fait qu'une fois par requête.
        if (!array_key_exists($orderId, $this->customerOrders)) {
            $this->customerOrders[$orderId] = $this->findCustomerOrder($request, $orderId);
        }

        return $this->customerOrders[$orderId];
    }

    private function findCustomerOrder(RequestInterface $request, int $orderId): ?Order
    {
        $customerId = $this->currentCustomer->getId();
        if ($customerId !== null) {
            return $this->getOrderOfCustomer($customerId, $orderId);
        }

        return $this->getGuestOrder($request, $orderId);
    }

    /**
     * Commande appartenant au client donné (client du jeton GraphQL ou de la session).
     */
    public function getOrderOfCustomer(int $customerId, int $orderId): ?Order
    {
        $order = $this->loadOrder($orderId);

        return $order !== null && $customerId > 0 && (int) $order->getCustomerId() === $customerId ? $order : null;
    }

    /**
     * Commande sans compte retrouvée par sa référence, l'e-mail et le nom de facturation, comme « Suivre ma commande ».
     */
    public function getGuestOrderByCredentials(string $incrementId, string $email, string $lastname): ?Order
    {
        $incrementId = trim($incrementId);
        $email = trim($email);
        $lastname = trim($lastname);
        if ($incrementId === '' || $email === '' || $lastname === '') {
            return null;
        }
        $order = $this->orderFactory->create()->loadByIncrementId($incrementId);
        if (!$order->getId() || $order->getCustomerId()) {
            return null;
        }
        $billingLastname = (string) $order->getBillingAddress()?->getLastname();

        return mb_strtolower((string) $order->getCustomerEmail()) === mb_strtolower($email)
            && mb_strtolower($billingLastname) === mb_strtolower($lastname)
            ? $order
            : null;
    }

    /**
     * Identifiant d'une commande par sa référence (sans contrôle d'accès : à contrôler ensuite).
     */
    public function getOrderIdByIncrementId(string $incrementId): int
    {
        $incrementId = trim($incrementId);

        return $incrementId === '' ? 0 : (int) $this->orderFactory->create()->loadByIncrementId($incrementId)->getId();
    }

    /**
     * Demande d'un achat en ligne du client donné.
     */
    public function getRmaOfCustomer(int $customerId, int $rmaId): ?Rma
    {
        $rma = $this->loadRma($rmaId);
        if ($rma === null || $rma->getPartnerId() !== null) {
            return null;
        }

        return $this->getOrderOfCustomer($customerId, $rma->getOrderId()) !== null ? $rma : null;
    }

    /**
     * Demande portant sur la commande sans compte déjà identifiée.
     */
    public function getRmaOfGuestOrder(Order $order, int $rmaId): ?Rma
    {
        $rma = $this->loadRma($rmaId);

        return $rma !== null && $rma->getPartnerId() === null && $rma->getOrderId() === (int) $order->getId() && !$order->getCustomerId()
            ? $rma
            : null;
    }

    public function getPartnerOrder(int $orderId): ?Order
    {
        $partnerId = $this->currentPartner->getActiveId();

        return $partnerId === null ? null : $this->partnerData->getOrder($partnerId, $orderId);
    }

    public function getCustomerRma(RequestInterface $request, int $rmaId): ?Rma
    {
        $rma = $this->loadRma($rmaId);
        if ($rma === null || $rma->getPartnerId() !== null) {
            return null;
        }

        return $this->getCustomerOrder($request, $rma->getOrderId()) !== null ? $rma : null;
    }

    public function getPartnerRma(int $rmaId): ?Rma
    {
        $rma = $this->loadRma($rmaId);
        $partnerId = $this->currentPartner->getActiveId();

        return $rma !== null && $partnerId !== null && $rma->getPartnerId() === $partnerId ? $rma : null;
    }

    public function getAuthorName(?Order $order = null): string
    {
        if ($this->currentCustomer->isLoggedIn()) {
            return $this->currentCustomer->getName();
        }

        $name = $order === null ? '' : trim($order->getCustomerFirstname() . ' ' . $order->getCustomerLastname());

        return $name !== '' ? $name : (string) __('Client');
    }

    public function getCustomerId(): ?int
    {
        return $this->currentCustomer->getId();
    }

    private function getGuestOrder(RequestInterface $request, int $orderId): ?Order
    {
        if ($this->guestHelper->loadValidOrder($request) !== true) {
            return null;
        }
        $order = $this->registry->registry('current_order');

        return $order instanceof Order && (int) $order->getId() === $orderId && !$order->getCustomerId() ? $order : null;
    }

    private function loadOrder(int $orderId): ?Order
    {
        if ($orderId <= 0) {
            return null;
        }
        try {
            $order = $this->orderRepository->get($orderId);
        } catch (NoSuchEntityException) {
            return null;
        }

        return $order instanceof Order ? $order : null;
    }

    private function loadRma(int $rmaId): ?Rma
    {
        if ($rmaId <= 0) {
            return null;
        }
        $rma = $this->rmaFactory->create();
        $this->rmaResource->load($rma, $rmaId);

        return $rma->getId() ? $rma : null;
    }
}
