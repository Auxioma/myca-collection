<?php

declare(strict_types=1);

namespace Myca\Partner\Model\GraphQl;

use Magento\Framework\GraphQl\Exception\GraphQlAuthorizationException;
use Magento\GraphQl\Model\Query\ContextInterface;
use Myca\Partner\Api\Data\PartnerInterface;
use Myca\Partner\Model\CurrentPartner;

/**
 * Garde commune des résolveurs B2B : client connecté par jeton ET rattaché à un partenaire actif.
 */
class PartnerAccess
{
    public function __construct(private readonly CurrentPartner $currentPartner)
    {
    }

    /**
     * @param ContextInterface $context
     */
    public function requireActivePartner($context): PartnerInterface
    {
        if ($context->getExtensionAttributes()->getIsCustomer() !== true) {
            throw new GraphQlAuthorizationException(__('The current customer isn\'t authorized.'));
        }
        $partner = $this->currentPartner->get();
        if ($partner === null) {
            throw new PartnerAccessException(__('Cet espace est réservé aux partenaires MYCA.'));
        }
        if (!$partner->isActive()) {
            throw new PartnerAccessException(__('Votre compte partenaire n’est pas actif. Contactez le service partenaires.'));
        }

        return $partner;
    }
}
