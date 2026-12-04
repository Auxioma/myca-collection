<?php

declare(strict_types=1);

namespace Myca\Quote\Model\GraphQl;

use Magento\Framework\App\Config\ScopeConfigInterface;
use Magento\Framework\GraphQl\Exception\GraphQlAuthorizationException;
use Magento\Framework\Stdlib\DateTime\TimezoneInterface;
use Magento\Store\Model\ScopeInterface;
use Myca\Quote\Model\Quote;
use Myca\Quote\ViewModel\Quotes;

/**
 * Données « prêtes à afficher » des devis pour le front Next.js, calculées avec le ViewModel de la page Hyvä
 * (mêmes libellés, statuts, résumés, étapes et actions).
 */
class QuotePresenter
{
    public function __construct(
        private readonly Quotes $quotes,
        private readonly ProductImage $productImage,
        private readonly TimezoneInterface $timezone,
        private readonly ScopeConfigInterface $scopeConfig
    ) {
    }

    /**
     * Garde des résolveurs : client connecté par jeton.
     *
     * @param \Magento\GraphQl\Model\Query\ContextInterface $context
     */
    public function requireCustomer($context): void
    {
        if ($context->getExtensionAttributes()->getIsCustomer() !== true) {
            throw new GraphQlAuthorizationException(__('The current customer isn\'t authorized.'));
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function summary(Quote $quote): array
    {
        $status = $this->quotes->getStatus($quote);
        $priced = $this->quotes->isPriced($quote);
        $validUntil = $quote->getData('valid_until');

        return [
            'id' => (int) $quote->getId(),
            'increment_id' => $quote->getIncrementId(),
            'created_at' => (string) $quote->getData('created_at'),
            'created_label' => $this->formatDate((string) $quote->getData('created_at')),
            'summary' => $this->quotes->getSummary($quote),
            'priced' => $priced,
            'subtotal_excl_tax' => $priced ? $this->quotes->formatPrice((float) $quote->getData('subtotal_excl_tax')) : null,
            'tax_amount' => $priced ? $this->quotes->formatPrice((float) $quote->getData('tax_amount')) : null,
            'grand_total' => $priced ? $this->quotes->formatPrice((float) $quote->getData('grand_total')) : null,
            'status' => ['code' => $quote->getStatus(), 'label' => $status['label'], 'tone' => $status['tone']],
            'valid_until_label' => $this->quotes->formatDate($validUntil ? (string) $validUntil : null),
            'has_pdf' => (bool) $quote->getData('pdf_path'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function detail(Quote $quote): array
    {
        $items = $this->quotes->getItems($quote);
        $first = reset($items) ?: null;
        $actionLabels = [
            'envoyer' => (string) __('Envoyer la demande'),
            'accepter' => (string) __('Accepter ce devis'),
            'commander' => (string) __('Transformer en commande'),
            'refuser' => (string) __('Refuser ce devis'),
            'annuler' => (string) __('Annuler ce devis'),
        ];

        return [
            'quote' => $this->summary($quote),
            'image_url' => $first ? $this->productImage->getUrlById((int) $first['product_id']) : null,
            'order_increment_id' => $quote->getData('order_increment_id') ? (string) $quote->getData('order_increment_id') : null,
            'proposal_note' => $quote->getData('proposal_note') ? (string) $quote->getData('proposal_note') : null,
            'items' => array_map(function (array $item): array {
                $unit = $item['unit_price_incl_tax'] === null ? null : (float) $item['unit_price_incl_tax'];

                return [
                    'name' => (string) $item['name'],
                    'sku' => (string) $item['sku'],
                    'qty' => (float) $item['qty'],
                    'unit_price' => $this->quotes->formatPrice($unit),
                    'row_total' => $this->quotes->formatPrice($unit === null ? null : $unit * (float) $item['qty']),
                ];
            }, $items),
            'steps' => array_map(fn (array $step): array => [
                'label' => $step['label'],
                'date_label' => $step['date'] ? $this->formatDate($step['date'], true) : null,
                'done' => $step['done'],
            ], $this->quotes->getSteps($quote)),
            'actions' => array_map(
                static fn (string $code): array => ['code' => $code, 'label' => $actionLabels[$code] ?? $code],
                $this->quotes->getActions($quote)
            ),
        ];
    }

    /**
     * Date au format moyen de la langue de la boutique (« 23 nov. 2026 »), comme Template::formatDate().
     */
    public function formatDate(string $date, bool $withTime = false): string
    {
        $locale = (string) $this->scopeConfig->getValue('general/locale/code', ScopeInterface::SCOPE_STORE) ?: 'fr_FR';

        return $this->timezone->formatDateTime(
            $date,
            \IntlDateFormatter::MEDIUM,
            $withTime ? \IntlDateFormatter::MEDIUM : \IntlDateFormatter::NONE,
            $locale
        );
    }
}
