<?php

declare(strict_types=1);

namespace Myca\Core\Model;

use Magento\Authorization\Model\UserContextInterface;
use Magento\Customer\Api\CustomerRepositoryInterface;
use Magento\Customer\Api\Data\CustomerInterface;
use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\Exception\NoSuchEntityException;

/**
 * Client connecté, quel que soit le canal : session (pages Magento) ou jeton (GraphQL, front Next.js).
 * UserContextInterface résout la session côté frontend et le jeton Bearer côté graphql/webapi.
 */
class CurrentCustomer
{
    private ?CustomerInterface $customer = null;
    private bool $loaded = false;

    public function __construct(
        private readonly UserContextInterface $userContext,
        private readonly CustomerRepositoryInterface $customerRepository
    ) {
    }

    public function getId(): ?int
    {
        if ((int) $this->userContext->getUserType() !== UserContextInterface::USER_TYPE_CUSTOMER) {
            return null;
        }
        $id = (int) $this->userContext->getUserId();

        return $id > 0 ? $id : null;
    }

    public function isLoggedIn(): bool
    {
        return $this->getId() !== null;
    }

    public function get(): ?CustomerInterface
    {
        if (!$this->loaded) {
            $this->loaded = true;
            $id = $this->getId();
            if ($id !== null) {
                try {
                    $this->customer = $this->customerRepository->getById($id);
                } catch (NoSuchEntityException|LocalizedException) {
                    $this->customer = null;
                }
            }
        }

        return $this->customer;
    }

    public function getName(): string
    {
        $customer = $this->get();

        return $customer === null ? '' : trim($customer->getFirstname() . ' ' . $customer->getLastname());
    }

    public function getEmail(): string
    {
        return (string) $this->get()?->getEmail();
    }

    public function getGroupId(): ?int
    {
        $customer = $this->get();

        return $customer === null ? null : (int) $customer->getGroupId();
    }
}
