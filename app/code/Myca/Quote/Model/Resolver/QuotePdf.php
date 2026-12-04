<?php

declare(strict_types=1);

namespace Myca\Quote\Model\Resolver;

use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Exception\GraphQlNoSuchEntityException;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Quote\Model\CustomerQuotes;
use Myca\Quote\Model\GraphQl\QuotePresenter;
use Myca\Quote\Model\QuoteManagement;

/**
 * Query.mycaQuotePdf : PDF figé (empreinte vérifiée) d'un devis du client connecté, encodé en base64.
 */
class QuotePdf implements ResolverInterface
{
    public function __construct(
        private readonly QuotePresenter $presenter,
        private readonly CustomerQuotes $customerQuotes,
        private readonly QuoteManagement $quoteManagement
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $this->presenter->requireCustomer($context);
        $quote = $this->customerQuotes->get((int) ($args['id'] ?? 0));
        if ($quote === null) {
            throw new GraphQlNoSuchEntityException(__('Ce devis est introuvable.'));
        }
        try {
            $content = $this->quoteManagement->getPdf($quote);
        } catch (LocalizedException $e) {
            throw new GraphQlNoSuchEntityException(__($e->getMessage()));
        }

        return [
            'filename' => sprintf('%s-v%d.pdf', $quote->getIncrementId(), (int) $quote->getData('version')),
            'content_base64' => base64_encode($content),
        ];
    }
}
