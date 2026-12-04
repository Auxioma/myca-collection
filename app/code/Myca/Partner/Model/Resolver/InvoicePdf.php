<?php

declare(strict_types=1);

namespace Myca\Partner\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Exception\GraphQlNoSuchEntityException;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Magento\Sales\Model\Order\Pdf\Invoice as InvoicePdfRenderer;
use Myca\Partner\Model\GraphQl\PartnerAccess;
use Myca\Partner\ViewModel\PartnerSpace;

/**
 * Query.mycaPartnerInvoicePdf : PDF Magento d'une facture, seulement parmi les factures du partenaire du jeton
 * (une facture d'une autre boutique répond « introuvable »). Servi au navigateur par une route Next.js.
 */
class InvoicePdf implements ResolverInterface
{
    public function __construct(
        private readonly PartnerAccess $access,
        private readonly PartnerSpace $space,
        private readonly InvoicePdfRenderer $renderer
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $this->access->requireActivePartner($context);
        $id = (int) ($args['id'] ?? 0);
        foreach ($this->space->getInvoices() as $invoice) {
            if ((int) $invoice->getId() === $id) {
                $pdf = $this->renderer->getPdf([$invoice]);

                return [
                    'filename' => 'facture-' . preg_replace('/[^A-Za-z0-9_-]/', '', (string) $invoice->getIncrementId()) . '.pdf',
                    'mime_type' => 'application/pdf',
                    'content_base64' => base64_encode($pdf->render()),
                ];
            }
        }
        throw new GraphQlNoSuchEntityException(__('Cette facture est introuvable.'));
    }
}
