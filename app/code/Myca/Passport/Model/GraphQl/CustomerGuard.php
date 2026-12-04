<?php

declare(strict_types=1);

namespace Myca\Passport\Model\GraphQl;

use Magento\Framework\GraphQl\Exception\GraphQlAuthorizationException;
use Myca\Core\Model\CurrentCustomer;

/**
 * Garde des résolveurs « Mes passeports » : client connecté par jeton.
 */
class CustomerGuard
{
    public function __construct(private readonly CurrentCustomer $currentCustomer)
    {
    }

    /**
     * @param \Magento\GraphQl\Model\Query\ContextInterface $context
     */
    public function requireCustomerId($context): int
    {
        $id = $this->currentCustomer->getId();
        if ($context->getExtensionAttributes()->getIsCustomer() !== true || $id === null) {
            throw new GraphQlAuthorizationException(__('The current customer isn\'t authorized.'));
        }

        return $id;
    }
}
