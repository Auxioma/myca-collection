<?php

declare(strict_types=1);

namespace Myca\Passport\Model\Resolver;

use Magento\Framework\App\Config\ScopeConfigInterface;
use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Magento\Framework\Stdlib\DateTime\TimezoneInterface;
use Magento\Store\Model\ScopeInterface;
use Myca\Passport\Model\GraphQl\ProductImage;
use Myca\Passport\Model\PassportManagement;
use Myca\Passport\ViewModel\Passport as PassportViewModel;

/**
 * Query.mycaPassport : page publique d'un passeport (mêmes lignes, statuts et certificat que la page Hyvä).
 * Aucune donnée personnelle, aucun comptage ici (voir mycaRecordPassportScan) : la réponse peut être mise en cache.
 */
class Passport implements ResolverInterface
{
    public function __construct(
        private readonly PassportManagement $passportManagement,
        private readonly PassportViewModel $view,
        private readonly ProductImage $productImage,
        private readonly TimezoneInterface $timezone,
        private readonly ScopeConfigInterface $scopeConfig
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $passport = $this->passportManagement->resolve((string) ($args['token'] ?? ''));
        if ($passport === null) {
            return null;
        }
        $replacement = $passport['replaced_by_id'] !== null
            ? $this->passportManagement->getPassport((int) $passport['replaced_by_id'])
            : null;
        $lot = $this->view->getLot($passport);
        $product = $this->view->getProduct($lot);
        $statusLabels = $this->view->getStatusLabels();
        $token = (string) $passport['token'];
        $collection = trim((string) ($lot['collection'] ?? ''));
        $active = $passport['status'] === PassportManagement::STATUS_ACTIVE;

        return [
            'token' => $token,
            'number' => $this->view->formatNumber($token),
            'active' => $active,
            'revoked_at_label' => !$active && $passport['revoked_at'] ? $this->formatDate((string) $passport['revoked_at']) : null,
            'revoked_reason' => !$active ? (string) $passport['revoked_reason'] : null,
            'replaced_by_token' => $replacement !== null ? (string) $replacement['token'] : null,
            'model_name' => $product ? (string) $product->getName() : (string) __('Vêtement MYCA'),
            'collection' => $collection !== '' ? $collection : null,
            'product_url_key' => $product && $product->getUrlKey() ? (string) $product->getUrlKey() : null,
            'image_url' => $this->productImage->getUrl($product, 'image'),
            'has_materials' => $this->view->hasMaterials($product),
            'rows' => array_map(static fn (array $row): array => $row + ['status_label' => $statusLabels[$row['status']] ?? ''],
                $this->view->getRows($lot, $passport, $product)),
            'certificate' => $this->view->hasCertificate($passport, $lot),
            'qr_svg' => $this->view->getQrSvg($token),
            'public_url' => $this->view->getPublicUrl($token),
        ];
    }

    private function formatDate(string $date): string
    {
        $locale = (string) $this->scopeConfig->getValue('general/locale/code', ScopeInterface::SCOPE_STORE) ?: 'fr_FR';

        return $this->timezone->formatDateTime($date, \IntlDateFormatter::MEDIUM, \IntlDateFormatter::NONE, $locale);
    }
}
