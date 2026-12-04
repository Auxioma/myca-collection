<?php

declare(strict_types=1);

namespace Myca\Partner\Controller\Profil;

use Magento\Customer\Model\Session as CustomerSession;
use Magento\Framework\App\RequestInterface;
use Magento\Framework\Controller\Result\RedirectFactory;
use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\Message\ManagerInterface;
use Myca\Partner\Api\Data\PartnerInterface;
use Myca\Partner\Controller\AbstractSave;
use Myca\Partner\Model\CurrentPartner;
use Myca\Partner\Model\PartnerProfile;

/**
 * M25 : informations de la boutique. Seul le titulaire du compte (rôle « owner ») peut les modifier.
 * Règles de saisie et contrôle du rôle : Model\PartnerProfile (partagé avec la mutation GraphQL).
 */
class Save extends AbstractSave
{
    protected const BACK_PATH = 'partenaire/profil';

    public function __construct(
        RequestInterface $request,
        RedirectFactory $redirectFactory,
        CustomerSession $customerSession,
        CurrentPartner $currentPartner,
        ManagerInterface $messageManager,
        private readonly PartnerProfile $partnerProfile
    ) {
        parent::__construct($request, $redirectFactory, $customerSession, $currentPartner, $messageManager);
    }

    protected function save(PartnerInterface $partner, int $customerId): void
    {
        try {
            $this->partnerProfile->save($partner, $customerId, (array) $this->request->getParams());
            $this->messageManager->addSuccessMessage(__('Le profil de la boutique a été enregistré.'));
        } catch (LocalizedException $e) {
            $this->messageManager->addErrorMessage($e->getMessage());
        }
    }
}
