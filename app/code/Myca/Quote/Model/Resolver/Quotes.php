<?php

declare(strict_types=1);

namespace Myca\Quote\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Quote\Model\GraphQl\QuotePresenter;
use Myca\Quote\Model\Quote;
use Myca\Quote\ViewModel\Quotes as QuotesViewModel;

/**
 * Query.mycaQuotes : indicateurs, liste filtrée et détail d'un devis du client connecté (page « Mes devis »).
 */
class Quotes implements ResolverInterface
{
    public function __construct(
        private readonly QuotePresenter $presenter,
        private readonly QuotesViewModel $quotes
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $this->presenter->requireCustomer($context);
        $all = $this->quotes->getQuotes();
        $counts = $this->quotes->getCounts();
        $filter = (string) ($args['filter'] ?? 'tous');
        $filter = isset($counts[$filter]) ? $filter : 'tous';
        $search = trim((string) ($args['search'] ?? ''));
        $visible = array_values(array_filter($all, function (Quote $quote) use ($filter, $search): bool {
            if (!$this->quotes->matches($quote, $filter)) {
                return false;
            }
            if ($search === '') {
                return true;
            }
            $haystack = [$quote->getIncrementId()];
            foreach ($this->quotes->getItems($quote) as $item) {
                $haystack[] = (string) $item['name'];
                $haystack[] = (string) $item['sku'];
            }

            return mb_stripos(implode(' ', $haystack), $search) !== false;
        }));
        $selectedId = (int) ($args['selected'] ?? 0);
        $selected = null;
        foreach ($all as $quote) {
            if ((int) $quote->getId() === $selectedId) {
                $selected = $quote;
            }
        }
        $selected ??= $visible[0] ?? null;
        $labels = [
            'tous' => (string) __('Mes devis'),
            'en-attente' => (string) __('En attente'),
            'acceptes' => (string) __('Acceptés'),
            'refuses' => (string) __('Refusés'),
            'brouillons' => (string) __('Brouillons'),
        ];

        return [
            'filter' => $filter,
            'search' => $search,
            'total_count' => count($all),
            'kpis' => array_map(
                static fn (string $code): array => ['code' => $code, 'label' => $labels[$code] ?? $code, 'count' => (int) $counts[$code]],
                array_keys($counts)
            ),
            'items' => array_map(fn (Quote $quote): array => $this->presenter->summary($quote), $visible),
            'selected' => $selected === null ? null : $this->presenter->detail($selected),
        ];
    }
}
