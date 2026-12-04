<?php

declare(strict_types=1);

namespace Myca\Quote\Model;

use Myca\Core\Model\CurrentCustomer;
use Myca\Quote\Model\ResourceModel\Quote\CollectionFactory;

/**
 * Devis du client connecté (session Magento ou jeton GraphQL) : un client ne voit et n'agit que sur les siens.
 */
class CustomerQuotes
{
    public function __construct(
        private readonly CurrentCustomer $currentCustomer,
        private readonly CollectionFactory $collectionFactory,
        private readonly QuoteManagement $quoteManagement
    ) {
    }

    /**
     * @return Quote[]
     */
    public function getList(): array
    {
        $customerId = (int) $this->currentCustomer->getId();
        if ($customerId <= 0) {
            return [];
        }
        $collection = $this->collectionFactory->create()
            ->addFieldToFilter('customer_id', ['eq' => $customerId])
            ->setOrder('quote_id', 'DESC');
        /** @var Quote[] $items */
        $items = $collection->getItems();

        return array_values($items);
    }

    public function get(int $quoteId): ?Quote
    {
        $customerId = (int) $this->currentCustomer->getId();
        $quote = $quoteId > 0 && $customerId > 0 ? $this->quoteManagement->load($quoteId) : null;

        return $quote !== null && $quote->getCustomerId() === $customerId ? $quote : null;
    }

    public function getCustomerId(): int
    {
        return (int) $this->currentCustomer->getId();
    }

    public function getAuthorName(): string
    {
        return $this->currentCustomer->getName();
    }
}
