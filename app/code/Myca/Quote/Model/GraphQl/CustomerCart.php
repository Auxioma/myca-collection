<?php

declare(strict_types=1);

namespace Myca\Quote\Model\GraphQl;

use Magento\Framework\Exception\NoSuchEntityException;
use Magento\Quote\Api\CartManagementInterface;
use Magento\Quote\Api\CartRepositoryInterface;
use Magento\Quote\Api\Data\CartInterface;

/**
 * Panier actif du client connecté par jeton (celui que le front Next.js lit avec customerCart).
 */
class CustomerCart
{
    public function __construct(
        private readonly CartManagementInterface $cartManagement,
        private readonly CartRepositoryInterface $cartRepository
    ) {
    }

    public function find(int $customerId): ?CartInterface
    {
        try {
            return $this->cartRepository->getActiveForCustomer($customerId);
        } catch (NoSuchEntityException) {
            return null;
        }
    }

    /**
     * Panier actif, créé s'il n'existe pas.
     */
    public function get(int $customerId): ?CartInterface
    {
        $cart = $this->find($customerId);
        if ($cart !== null) {
            return $cart;
        }
        $this->cartManagement->createEmptyCartForCustomer($customerId);

        return $this->find($customerId);
    }
}
