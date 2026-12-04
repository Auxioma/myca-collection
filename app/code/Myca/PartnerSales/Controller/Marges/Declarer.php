<?php

declare(strict_types=1);

namespace Myca\PartnerSales\Controller\Marges;

use Magento\Customer\Model\Session as CustomerSession;
use Magento\Framework\App\RequestInterface;
use Magento\Framework\Controller\Result\RedirectFactory;
use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\Message\ManagerInterface;
use Myca\Partner\Api\Data\PartnerInterface;
use Myca\Partner\Controller\AbstractSave;
use Myca\Partner\Model\CurrentPartner;
use Myca\PartnerSales\Model\SalesActions;

/**
 * Déclare (ou efface) le prix de vente HT d'une commande en dropshipping de la boutique.
 */
class Declarer extends AbstractSave
{
    protected const BACK_PATH = 'partenaire/marges/index/vue/ventes';

    public function __construct(
        RequestInterface $request,
        RedirectFactory $redirectFactory,
        CustomerSession $customerSession,
        CurrentPartner $currentPartner,
        ManagerInterface $messageManager,
        private readonly SalesActions $actions
    ) {
        parent::__construct($request, $redirectFactory, $customerSession, $currentPartner, $messageManager);
    }

    protected function save(PartnerInterface $partner, int $customerId): void
    {
        try {
            $this->messageManager->addSuccessMessage($this->actions->declareSale(
                $partner,
                (int) $this->request->getParam('order_id'),
                (string) $this->request->getParam('amount')
            ));
        } catch (LocalizedException $e) {
            $this->messageManager->addErrorMessage($e->getMessage());
        }
    }
}
