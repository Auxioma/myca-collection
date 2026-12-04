<?php

declare(strict_types=1);

namespace Myca\Rma\Model\GraphQl;

use Magento\Framework\App\Config\ScopeConfigInterface;
use Magento\Framework\Stdlib\DateTime\TimezoneInterface;
use Magento\Sales\Model\Order;
use Magento\Store\Model\ScopeInterface;
use Myca\Partner\ViewModel\PartnerSpace;
use Myca\Rma\Model\ReturnPolicy;
use Myca\Rma\Model\Rma;
use Myca\Rma\ViewModel\Returns;

/**
 * Données « prêtes à afficher » des retours pour le front Next.js : mêmes libellés, tons, dates et montants que les
 * gabarits Hyvä (Myca_Rma::customer/*, partner/returns.phtml, request-form.phtml), calculés par le ViewModel Returns.
 * Le mode « customer » couvre aussi le client sans compte ; « partner » la boutique.
 */
class Presenter
{
    public const MODE_CUSTOMER = 'customer';
    public const MODE_GUEST = 'guest';
    public const MODE_PARTNER = 'partner';

    private const FILTERS = [
        'toutes' => ['layers', 'Toutes les demandes'],
        'retours' => ['refresh', 'Retours'],
        'echanges' => ['swap', 'Échanges'],
        'sav' => ['wrench', 'SAV'],
        'en-cours' => ['clock', 'En cours'],
        'cloturees' => ['check-circle', 'Clôturées'],
    ];
    private const TYPE_BY_FILTER = [
        'retours' => ReturnPolicy::TYPE_RETURN,
        'echanges' => ReturnPolicy::TYPE_EXCHANGE,
        'sav' => ReturnPolicy::TYPE_WARRANTY,
    ];
    private const PERIODS = ['30' => '30 derniers jours', '90' => '3 derniers mois', '365' => '12 derniers mois', 'tout' => 'Toute la période'];

    /** @var array<int, array<int, array<string, mixed>>> */
    private array $items = [];

    public function __construct(
        private readonly Returns $returns,
        private readonly PartnerSpace $space,
        private readonly TimezoneInterface $timezone,
        private readonly ScopeConfigInterface $scopeConfig
    ) {
    }

    public function formatDate(?string $date, bool $withTime = false): ?string
    {
        if ($date === null || $date === '') {
            return null;
        }
        $locale = (string) $this->scopeConfig->getValue('general/locale/code', ScopeInterface::SCOPE_STORE) ?: 'fr_FR';

        return $this->timezone->formatDateTime(
            $date,
            \IntlDateFormatter::MEDIUM,
            $withTime ? \IntlDateFormatter::MEDIUM : \IntlDateFormatter::NONE,
            $locale
        );
    }

    private function formatDeadline(?\DateTimeImmutable $deadline): ?string
    {
        return $deadline === null ? null : $this->formatDate($deadline->setTimezone(new \DateTimeZone('UTC'))->format('Y-m-d H:i:s'));
    }

    private function formatAmount(Rma $rma, string $mode): ?string
    {
        $refunded = $rma->getData('refunded_amount');
        if ($refunded === null) {
            return null;
        }
        if ($mode === self::MODE_PARTNER) {
            return $this->space->formatPrice((float) $refunded);
        }
        $order = $this->returns->getOrder($rma);

        return $order === null ? null : (string) $order->formatPriceTxt((float) $refunded);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function rawItems(Rma $rma): array
    {
        return $this->items[(int) $rma->getId()] ??= $this->returns->getItems($rma);
    }

    /**
     * Ligne des tableaux « Mes demandes » (client) et des demandes de la boutique.
     *
     * @return array<string, mixed>
     */
    public function row(Rma $rma, string $mode): array
    {
        $items = $this->rawItems($rma);
        $first = reset($items) ?: null;

        return [
            'id' => (int) $rma->getId(),
            'increment_id' => $rma->getIncrementId(),
            'created_at' => (string) $this->formatDate((string) $rma->getData('created_at')),
            'order_number' => (string) $rma->getData('order_increment_id'),
            'type' => ['code' => $rma->getType(), 'label' => $this->returns->getTypeLabel($rma), 'tone' => $this->returns->getTypeTone($rma->getType())],
            'reason_label' => $this->returns->getReasonLabel($rma),
            'status' => ['code' => $rma->getStatus()] + $this->returns->getStatus($rma),
            'is_open' => $this->returns->isOpen($rma),
            'refunded' => $this->formatAmount($rma, $mode),
            'first_item' => $first === null ? null : (string) $first['name'],
            'items_count' => count($items),
        ];
    }

    /**
     * Détail d'une demande : articles, suivi, messages, règle de remboursement et actions du demandeur.
     *
     * @return array<string, mixed>
     */
    public function detail(Rma $rma, string $mode): array
    {
        $order = $this->returns->getOrder($rma);
        $items = $this->rawItems($rma);
        $imageUrl = null;
        if ($mode === self::MODE_PARTNER && $order !== null && ($first = reset($items))) {
            $orderItem = $order->getItemById((int) $first['order_item_id']);
            $imageUrl = $orderItem ? ($this->space->getProductImageUrl($orderItem->getProduct()) ?: null) : null;
            // Hors thème (zone graphql), l'image de remplacement n'a pas d'URL valide : pas de vignette.
            if ($imageUrl !== null && str_contains($imageUrl, '/placeholder/')) {
                $imageUrl = null;
            }
        }

        return $this->row($rma, $mode) + [
            'order_id' => $rma->getOrderId(),
            'origin' => $rma->getOrigin(),
            'origin_label' => $this->returns->getOriginLabel($rma->getOrigin()),
            'comment' => $rma->getData('comment') ? (string) $rma->getData('comment') : null,
            'items' => array_map(fn (array $item) => [
                'name' => (string) $item['name'],
                'sku' => (string) $item['sku'],
                'qty' => (float) $item['qty'],
                'exchange_wish' => $item['exchange_wish'] ? (string) $item['exchange_wish'] : null,
                'condition_label' => $item['item_condition'] ? $this->returns->getConditionLabel((string) $item['item_condition']) : null,
            ], $items),
            'steps' => array_map(fn (array $step) => [
                'label' => $step['label'],
                'state' => $step['state'],
                'date' => $this->formatDate($step['date'], true),
            ], $this->returns->getSteps($rma)),
            'messages' => array_map(fn (array $message) => [
                'author_label' => $this->returns->getAuthorLabel((string) $message['author_type']),
                'is_staff' => $message['author_type'] === 'admin',
                'date' => (string) $this->formatDate((string) $message['created_at'], true),
                'message' => (string) $message['message'],
            ], $this->returns->getMessages($rma)),
            'refund_rule' => $this->returns->getRefundRule($rma),
            'actions' => $this->returns->getRequesterActions($rma),
            'can_declare_partner_refund' => $mode === self::MODE_PARTNER && $this->returns->canDeclarePartnerRefund($rma),
            'partner_refund_label' => $rma->getOrigin() === ReturnPolicy::ORIGIN_DROPSHIP
                ? (string) ((int) $rma->getData('partner_refunded_customer') ? __('Déclaré par la boutique') : __('À faire par la boutique'))
                : null,
            'image_url' => $imageUrl,
        ];
    }

    /**
     * Formulaire « Demander un retour » d'une commande (request-form.phtml).
     *
     * @return array<string, mixed>
     */
    public function form(Order $order, string $mode): array
    {
        $isPartner = $mode === self::MODE_PARTNER;
        $origin = $this->returns->getOrderOrigin($order);
        $types = $this->returns->getAllowedTypes($origin);
        $typeLabels = $this->returns->getTypeLabels();
        $reasonsByType = $this->returns->getReasonsByType();
        $returnable = $this->returns->getReturnableQtys($order);
        $returnClosed = $this->returns->isDeadlinePassed($order);
        $defaultType = $returnClosed || !in_array(ReturnPolicy::TYPE_RETURN, $types, true) ? ReturnPolicy::TYPE_WARRANTY : ReturnPolicy::TYPE_RETURN;
        $typeHelp = [
            ReturnPolicy::TYPE_RETURN => (string) __('Rétractation : vous renvoyez l’article et êtes remboursé.'),
            ReturnPolicy::TYPE_EXCHANGE => (string) __('Une autre taille ou un autre coloris du même modèle.'),
            ReturnPolicy::TYPE_WARRANTY => (string) __('Défaut, article endommagé ou non conforme.'),
        ];
        $deadline = $this->returns->getDeadline($order);
        $items = [];
        foreach ($order->getAllVisibleItems() as $item) {
            $itemId = (int) $item->getItemId();
            $max = (int) floor($returnable[$itemId] ?? 0);
            $items[] = [
                'order_item_id' => $itemId,
                'name' => (string) $item->getName(),
                'sku' => (string) $item->getSku(),
                'max_qty' => $max,
                'availability' => $max > 0 ? (string) __('%1 retournable(s)', $max) : (string) __('Déjà retourné ou non expédié'),
            ];
        }

        return [
            'order_id' => (int) $order->getId(),
            'order_number' => (string) $order->getIncrementId(),
            'order_date' => (string) $this->formatDate((string) $order->getCreatedAt()),
            'origin' => $origin,
            'origin_label' => $origin === null ? null : $this->returns->getOriginLabel($origin),
            'blocking' => $this->returns->getBlockingReasons($order),
            'types' => array_map(fn (string $type) => [
                'code' => $type,
                'label' => $typeLabels[$type] ?? $type,
                'help' => $typeHelp[$type] ?? '',
                'disabled' => $type !== ReturnPolicy::TYPE_WARRANTY && $returnClosed,
                'reasons' => array_map(
                    static fn ($code, $label) => ['value' => (string) $code, 'label' => (string) $label],
                    array_keys($reasonsByType[$type] ?? []),
                    $reasonsByType[$type] ?? []
                ),
            ], $types),
            'default_type' => $defaultType,
            'return_closed_notice' => $returnClosed
                ? (string) __('Le délai de retour de %1 jours est dépassé ; un défaut reste couvert par la garantie.', $this->returns->getPolicyDays($order))
                : null,
            'store_notice' => $origin === ReturnPolicy::ORIGIN_STORE
                ? (string) __('Article vendu sur le stock de votre boutique : votre client le retourne à votre comptoir, selon votre politique. MYCA traite uniquement les dossiers de garantie fournisseur.')
                : null,
            'needs_origin' => $isPartner && $origin === null,
            'items' => $items,
            'deadline' => $this->formatDeadline($deadline)
                ?? (string) __('%1 jours après la livraison', $this->returns->getPolicyDays($order)),
            'warranty_deadline' => $this->formatDeadline($this->returns->getDeadline($order, ReturnPolicy::TYPE_WARRANTY)),
            'info_note' => $isPartner
                ? (string) __('Dropshipping : retour logistique par MYCA ; vous remboursez votre client ; MYCA vous émet un avoir après contrôle des articles.')
                : (string) __('Après réception et contrôle des articles, MYCA vous rembourse sur le moyen de paiement utilisé. Les instructions de retour vous sont envoyées dès l’autorisation de la demande.'),
        ];
    }

    /**
     * Page « Retours & SAV » de la boutique (partner/returns.phtml) : indicateurs, filtres, tableau, détail.
     *
     * @param Rma[] $rmas demandes de la boutique active
     * @return array<string, mixed>
     */
    public function partnerPage(array $rmas, string $filter, string $period, string $query, int $selectedId): array
    {
        $filter = isset(self::FILTERS[$filter]) ? $filter : 'toutes';
        $period = isset(self::PERIODS[$period]) ? $period : 'tout';
        $query = trim($query);
        $since = $period === 'tout' ? 0 : strtotime('-' . (int) $period . ' days');

        $matchesFilter = fn (Rma $rma, string $code): bool => match ($code) {
            'toutes' => true,
            'en-cours' => $this->returns->isOpen($rma),
            'cloturees' => !$this->returns->isOpen($rma),
            default => $rma->getType() === (self::TYPE_BY_FILTER[$code] ?? null),
        };
        $matchesSearch = function (Rma $rma) use ($query): bool {
            if ($query === '') {
                return true;
            }
            $haystack = [$rma->getIncrementId(), (string) $rma->getData('order_increment_id')];
            foreach ($this->rawItems($rma) as $item) {
                $haystack[] = (string) $item['name'];
                $haystack[] = (string) $item['sku'];
            }

            return mb_stripos(implode(' ', $haystack), $query) !== false;
        };
        $inScope = array_values(array_filter(
            $rmas,
            static fn (Rma $rma) => strtotime((string) $rma->getData('created_at')) >= $since && $matchesSearch($rma)
        ));
        $visible = array_values(array_filter($inScope, static fn (Rma $rma) => $matchesFilter($rma, $filter)));

        $selected = null;
        foreach ($visible as $rma) {
            if ($selected === null || (int) $rma->getId() === $selectedId) {
                $selected = $rma;
            }
        }
        // Une demande ouverte par lien direct reste affichée même si les filtres la masquent.
        if ($selectedId > 0 && ($selected === null || (int) $selected->getId() !== $selectedId)) {
            foreach ($rmas as $rma) {
                if ((int) $rma->getId() === $selectedId) {
                    $selected = $rma;
                }
            }
        }

        $count = static fn (string $code) => count(array_filter($rmas, static fn (Rma $rma) => $matchesFilter($rma, $code)));
        $closed = $count('cloturees');
        $credited = array_sum(array_map(static fn (Rma $rma) => (float) $rma->getData('refunded_amount'), $rmas));
        $filters = [];
        foreach (self::FILTERS as $code => [$icon, $label]) {
            $filters[] = [
                'code' => $code,
                'icon' => $icon,
                'label' => (string) __($label),
                'count' => count(array_filter($inScope, static fn (Rma $rma) => $matchesFilter($rma, $code))),
            ];
        }
        $periods = [];
        foreach (self::PERIODS as $code => $label) {
            $periods[] = ['value' => (string) $code, 'label' => (string) __($label)];
        }

        return [
            'total_count' => count($rmas),
            'filter' => $filter,
            'period' => $period,
            'query' => $query,
            'kpis' => [
                ['icon' => 'refresh', 'label' => (string) __('Demandes totales'), 'value' => (string) count($rmas), 'detail' => null],
                ['icon' => 'box', 'label' => (string) __('Retours'), 'value' => (string) $count('retours'), 'detail' => null],
                ['icon' => 'swap', 'label' => (string) __('Échanges'), 'value' => (string) $count('echanges'), 'detail' => null],
                ['icon' => 'wrench', 'label' => (string) __('SAV / garantie'), 'value' => (string) $count('sav'), 'detail' => null],
                ['icon' => 'clock', 'label' => (string) __('En cours'), 'value' => (string) $count('en-cours'), 'detail' => null],
                ['icon' => 'check-circle', 'label' => (string) __('Clôturées'), 'value' => (string) $closed, 'detail' => $rmas ? sprintf('%d %%', round($closed / count($rmas) * 100)) : null],
                ['icon' => 'euro', 'label' => (string) __('Avoirs MYCA'), 'value' => $this->space->formatPrice($credited), 'detail' => null],
            ],
            'filters' => $filters,
            'periods' => $periods,
            'rows' => array_map(fn (Rma $rma) => $this->row($rma, self::MODE_PARTNER), $visible),
            'selected' => $selected === null ? null : $this->detail($selected, self::MODE_PARTNER),
        ];
    }
}
