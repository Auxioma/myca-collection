<?php

declare(strict_types=1);

namespace Myca\Partner\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Magento\Framework\UrlInterface;
use Myca\Partner\ViewModel\BecomePartner;

/**
 * Query.mycaPartnerApplicationForm (P17, public) : pays desservis, tranches de volume, modes de vente et page des
 * conditions B2B (chemin relatif, servi par le front).
 */
class ApplicationForm implements ResolverInterface
{
    public function __construct(
        private readonly BecomePartner $form,
        private readonly UrlInterface $url
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $options = static function (array $list): array {
            $result = [];
            foreach ($list as $code => $label) {
                $result[] = ['code' => (string) $code, 'label' => (string) $label];
            }

            return $result;
        };
        $terms = $this->form->getTermsUrl();
        if ($terms !== null) {
            $base = rtrim($this->url->getBaseUrl(), '/');
            $terms = str_starts_with($terms, $base) ? (substr($terms, strlen($base)) ?: '/') : $terms;
        }
        $countries = $this->form->getCountries();

        return [
            'countries' => $options($countries),
            'default_country' => isset($countries['FR']) ? 'FR' : (string) array_key_first($countries),
            'volumes' => $options($this->form->getVolumes()),
            'sales_modes' => $options([
                'dropship' => __('Dropshipping'),
                'stock' => __('Achat de stock'),
                'both' => __('Dropshipping et achat de stock'),
            ]),
            'terms_url' => $terms,
        ];
    }
}
