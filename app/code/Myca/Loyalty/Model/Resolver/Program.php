<?php

declare(strict_types=1);

namespace Myca\Loyalty\Model\Resolver;

use Magento\Framework\App\Config\ScopeConfigInterface;
use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Exception\GraphQlAuthorizationException;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Magento\Framework\Stdlib\DateTime\TimezoneInterface;
use Magento\Store\Model\ScopeInterface;
use Myca\Loyalty\ViewModel\Program as ProgramViewModel;

/**
 * Query.mycaLoyaltyProgram : page « Mon programme fidélité », calculée avec le ViewModel de la page Hyvä.
 */
class Program implements ResolverInterface
{
    private const HISTORY_LIMIT = 5;

    public function __construct(
        private readonly ProgramViewModel $program,
        private readonly TimezoneInterface $timezone,
        private readonly ScopeConfigInterface $scopeConfig
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        if ($context->getExtensionAttributes()->getIsCustomer() !== true) {
            throw new GraphQlAuthorizationException(__('The current customer isn\'t authorized.'));
        }
        if (!$this->program->isAvailable()) {
            return [
                'available' => false, 'points_available' => 0, 'points_available_label' => '', 'points_pending' => 0,
                'points_pending_label' => '', 'next_reward' => null, 'rewards' => [], 'progress' => [],
                'points_per_euro_label' => '', 'expiry_months' => 0, 'vouchers' => [], 'history' => [],
                'history_has_more' => false, 'totals' => [],
            ];
        }
        $account = $this->program->getAccount();
        $available = (int) $account['available'];
        $totals = $this->program->getTotals();
        $rewards = $this->program->getRewards();
        $next = $this->program->getNextReward();
        $showAll = (bool) ($args['history_all'] ?? false);
        $history = $this->program->getHistory($showAll ? null : self::HISTORY_LIMIT);
        $perEuro = $this->program->getPointsPerEuro();

        $progress = [['points_label' => (string) __('0 pt'), 'amount_label' => null, 'reached' => $available >= 0]];
        $rewardRows = [];
        foreach ($rewards as $threshold => $amount) {
            $progress[] = [
                'points_label' => $this->points((int) $threshold),
                'amount_label' => (string) __('bon de %1', $this->program->formatPrice((float) $amount)),
                'reached' => $available >= $threshold,
            ];
            $usable = $available >= $threshold;
            $rewardRows[] = [
                'points' => (int) $threshold,
                'points_label' => $this->points((int) $threshold),
                'amount_label' => $this->program->formatPrice((float) $amount),
                'usable' => $usable,
                'missing_label' => $usable ? null : (string) __('Encore %1', $this->points((int) $threshold - $available)),
            ];
        }

        return [
            'available' => true,
            'points_available' => $available,
            'points_available_label' => $this->points($available),
            'points_pending' => (int) $account['pending'],
            'points_pending_label' => $this->points((int) $account['pending']),
            'next_reward' => $next === null ? null : [
                'points' => (int) $next['points'],
                'points_label' => $this->points((int) $next['points']),
                'amount_label' => $this->program->formatPrice((float) $next['amount']),
            ],
            'rewards' => $rewardRows,
            'progress' => $rewards ? $progress : [],
            'points_per_euro_label' => $perEuro === 1.0 ? (string) __('1 point') : (string) __('%1 points', $perEuro),
            'expiry_months' => $this->program->getExpiryMonths(),
            'vouchers' => array_map(fn (array $voucher): array => [
                'code' => (string) $voucher['code'],
                'amount_label' => $this->program->formatPrice((float) $voucher['amount']),
            ], $this->program->getActiveVouchers()),
            'history' => array_map(function (array $entry): array {
                $change = $this->program->getEntryPoints($entry);

                return [
                    'date_label' => $this->formatDate((string) $entry['created_at']),
                    'label' => $this->program->getEventLabel((string) $entry['event']),
                    'reason' => $entry['reason'] !== null && $entry['reason'] !== '' ? (string) $entry['reason'] : null,
                    'points_label' => sprintf('%+d pts', $change['points']),
                    'negative' => $change['points'] < 0,
                    'pending' => $change['pending'],
                ];
            }, $history),
            'history_has_more' => !$showAll && count($history) === self::HISTORY_LIMIT,
            'totals' => array_map(fn (array $row): array => [
                'label' => (string) $row[0],
                'value' => (int) $row[1],
                'value_label' => number_format((int) $row[1], 0, ',', "\u{202F}"),
            ], [
                [__('Disponibles'), $available],
                [__('En attente'), $account['pending']],
                [__('Utilisés'), $totals['used']],
                [__('Annulés'), $totals['canceled']],
                [__('Expirés'), $totals['expired']],
            ]),
        ];
    }

    private function points(int $value): string
    {
        return (string) __('%1 points', number_format($value, 0, ',', "\u{202F}"));
    }

    private function formatDate(string $date): string
    {
        $locale = (string) $this->scopeConfig->getValue('general/locale/code', ScopeInterface::SCOPE_STORE) ?: 'fr_FR';

        return $this->timezone->formatDateTime($date, \IntlDateFormatter::MEDIUM, \IntlDateFormatter::NONE, $locale);
    }
}
