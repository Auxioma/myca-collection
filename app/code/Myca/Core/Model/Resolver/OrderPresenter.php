<?php

declare(strict_types=1);

namespace Myca\Core\Model\Resolver;

use Magento\Catalog\Model\Product;
use Magento\Framework\UrlInterface;
use Magento\Sales\Model\Order;
use Magento\Store\Model\StoreManagerInterface;
use Myca\Core\ViewModel\AccountOverview as AccountOverviewViewModel;
use Myca\Core\ViewModel\OrderProgress;

/**
 * Commande du client au format MycaAccountOrder : statut et étapes d'OrderProgress, vignette du premier article.
 */
class OrderPresenter
{
    public function __construct(
        private readonly OrderProgress $progress,
        private readonly AccountOverviewViewModel $overview,
        private readonly StoreManagerInterface $storeManager
    ) {
    }

    /**
     * @return array<string, mixed>
     */
    public function present(Order $order): array
    {
        $items = array_values($order->getAllVisibleItems());
        $first = $items[0] ?? null;
        $steps = [];
        foreach ($this->progress->getSteps($order) as $code => $step) {
            $steps[] = [
                'code' => $code,
                'label' => $step['label'],
                'date' => $this->isoDate($step['date']),
                'state' => $step['done'] ? 'done' : 'todo',
            ];
        }

        return [
            'number' => (string) $order->getIncrementId(),
            'date' => (string) $this->isoDate($order->getCreatedAt()),
            'grand_total' => html_entity_decode(strip_tags((string) $order->formatPriceTxt($order->getGrandTotal())), ENT_QUOTES),
            'status' => $this->progress->getStatus($order),
            'product_name' => $first?->getName(),
            'items_label' => $first ? $first->getName() . (count($items) > 1 ? ' +' . (count($items) - 1) : '') : '',
            'image_url' => $this->imageUrl($first?->getProduct()),
            'can_track' => $this->progress->isInProgress($order) && $order->hasShipments(),
            'steps' => $steps,
        ];
    }

    /**
     * Date Magento (UTC, « Y-m-d H:i:s ») → ISO 8601 ; le front l'affiche dans le fuseau du site.
     */
    private function isoDate(?string $value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }
        $time = strtotime($value . ' UTC');

        return $time === false ? null : gmdate('Y-m-d\TH:i:s\Z', $time);
    }

    private function imageUrl(?Product $product): ?string
    {
        if ($product === null) {
            return null;
        }
        $file = (string) ($product->getData('thumbnail') ?: $product->getData('small_image'));
        if ($file === '' || $file === 'no_selection') {
            return null;
        }
        try {
            $url = $this->overview->getImageUrl($product);
            if ($url !== '' && !str_contains($url, '/placeholder/')) {
                return $url;
            }
        } catch (\Throwable) {
            // Pas de thème en zone graphql selon la configuration : image d'origine.
        }

        return $this->storeManager->getStore()->getBaseUrl(UrlInterface::URL_TYPE_MEDIA) . 'catalog/product' . $file;
    }
}
