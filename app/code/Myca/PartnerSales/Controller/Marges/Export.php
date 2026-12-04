<?php

declare(strict_types=1);

namespace Myca\PartnerSales\Controller\Marges;

use Magento\Framework\App\Action\HttpGetActionInterface;
use Magento\Framework\Controller\Result\Raw;
use Magento\Framework\Controller\Result\RawFactory;
use Magento\Framework\Controller\Result\RedirectFactory;
use Magento\Framework\Controller\ResultInterface;
use Myca\Core\Model\CurrentCustomer;
use Myca\Partner\Model\CurrentPartner;
use Myca\PartnerSales\Model\SalesCsv;

/**
 * « Exporter les ventes (CSV) » : lignes de la boutique, séparateur point-virgule (Excel français).
 */
class Export implements HttpGetActionInterface
{
    public function __construct(
        private readonly RawFactory $rawFactory,
        private readonly RedirectFactory $redirectFactory,
        private readonly CurrentCustomer $currentCustomer,
        private readonly CurrentPartner $currentPartner,
        private readonly SalesCsv $salesCsv
    ) {
    }

    public function execute(): ResultInterface
    {
        $partnerId = $this->currentPartner->getActiveId();
        if (!$this->currentCustomer->isLoggedIn() || $partnerId === null) {
            return $this->redirectFactory->create()->setPath('customer/account/login');
        }
        /** @var Raw $result */
        $result = $this->rawFactory->create();
        $result->setHeader('Content-Type', 'text/csv; charset=UTF-8', true)
            ->setHeader('Content-Disposition', 'attachment; filename="' . SalesCsv::FILENAME . '"', true)
            ->setHeader('Cache-Control', 'private, no-store', true)
            ->setContents($this->salesCsv->build($partnerId));

        return $result;
    }
}
