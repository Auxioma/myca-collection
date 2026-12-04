<?php

declare(strict_types=1);

namespace Myca\PartnerSales\Model;

use Magento\Framework\Exception\LocalizedException;
use Myca\Dropship\Model\ResourceModel\DropshipOrder;
use Myca\Partner\Api\Data\PartnerInterface;
use Myca\Partner\Model\PartnerData;
use Myca\Partner\Model\ResourceModel\Partner as PartnerResource;

/**
 * Écritures de M21, communes aux pages Hyvä (contrôleurs) et au front Next.js (GraphQL) :
 * grille de prix (titulaire uniquement) et déclaration du prix de vente d'une commande en dropshipping.
 */
class SalesActions
{
    public function __construct(
        private readonly SalesData $salesData,
        private readonly PartnerResource $partnerResource,
        private readonly PartnerData $partnerData,
        private readonly DropshipOrder $dropshipOrder
    ) {
    }

    public function isOwner(PartnerInterface $partner, int $customerId): bool
    {
        return $this->partnerResource->getUserRole((int) $partner->getId(), $customerId) === 'owner';
    }

    /**
     * @param array<int|string, mixed> $prices identifiant du modèle => prix HT (vide = retiré de la grille)
     * @throws LocalizedException
     */
    public function savePrices(PartnerInterface $partner, int $customerId, array $prices): string
    {
        if (!$this->isOwner($partner, $customerId)) {
            throw new LocalizedException(__('Seul le titulaire du compte boutique peut modifier les prix de vente.'));
        }
        $this->salesData->savePrices((int) $partner->getId(), array_map(static fn ($v) => is_scalar($v) ? (string) $v : '', $prices));

        return (string) __('Vos prix de vente sont enregistrés. Les marges sont recalculées.');
    }

    /**
     * @throws LocalizedException
     */
    public function declareSale(PartnerInterface $partner, int $orderId, string $amount): string
    {
        $partnerId = (int) $partner->getId();
        $mode = $this->dropshipOrder->getForPartner($partnerId)[$orderId]['mode'] ?? null;
        if (!$this->partnerData->ownsOrder($partnerId, $orderId) || $mode !== DropshipOrder::MODE_DROPSHIP) {
            throw new LocalizedException(__('Cette commande est introuvable.'));
        }
        $value = str_replace([' ', "\u{00A0}", "\u{202F}", ','], ['', '', '', '.'], trim($amount));
        if ($value !== '' && (!is_numeric($value) || (float) $value <= 0 || (float) $value > 1000000)) {
            throw new LocalizedException(__('Indiquez un montant HT positif, ou laissez vide.'));
        }
        $this->dropshipOrder->save($orderId, $partnerId, DropshipOrder::MODE_DROPSHIP, $value === '' ? null : round((float) $value, 2));

        return (string) __('Le prix de vente de la commande est enregistré.');
    }
}
