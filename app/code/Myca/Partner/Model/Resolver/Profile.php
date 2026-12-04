<?php

declare(strict_types=1);

namespace Myca\Partner\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Partner\Api\Data\PartnerInterface;
use Myca\Partner\Model\GraphQl\PartnerAccess;
use Myca\Partner\Model\PartnerProfile;
use Myca\Partner\ViewModel\PartnerSpace;

/**
 * Query.mycaPartnerProfile (M25, profile.phtml) : fiche boutique, champs modifiables par le titulaire seulement.
 */
class Profile implements ResolverInterface
{
    public function __construct(
        private readonly PartnerAccess $access,
        private readonly PartnerSpace $space,
        private readonly PartnerProfile $profile
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        return $this->build($this->access->requireActivePartner($context));
    }

    /**
     * @return array<string, mixed>
     */
    public function build(PartnerInterface $partner): array
    {
        $field = fn (string $name) => $this->space->getField($name);
        $modes = $partner->getSalesModes();
        $countries = [];
        foreach ($this->space->getCountryOptions() as $code => $name) {
            $countries[] = ['code' => $code, 'label' => $name];
        }
        $switches = [];
        foreach (PartnerProfile::SWITCHES as $code => $label) {
            $switches[] = ['code' => $code, 'label' => (string) __($label), 'enabled' => $field($code) === '1'];
        }

        return [
            'can_edit' => $this->space->isOwner(),
            'code' => $partner->getCode(),
            'company_name' => $partner->getCompanyName(),
            'status' => ['label' => (string) __('Actif'), 'tone' => 'success'],
            'partnership' => ['label' => (string) __('Partenaire B2B'), 'tone' => 'premium'],
            'sales_modes' => [
                ['code' => PartnerInterface::MODE_DROPSHIP, 'label' => (string) __('Dropshipping (sans stock)'), 'enabled' => in_array(PartnerInterface::MODE_DROPSHIP, $modes, true)],
                ['code' => PartnerInterface::MODE_STOCK, 'label' => (string) __('Achat de stock (tarif grossiste)'), 'enabled' => in_array(PartnerInterface::MODE_STOCK, $modes, true)],
            ],
            'logo_url' => $this->space->getLogoUrl() ?: null,
            'street' => $field('street'),
            'postcode' => $field('postcode'),
            'city' => $field('city'),
            'country_id' => $field('country_id'),
            'phone' => $field('phone'),
            'email' => $field('email'),
            'description' => $field('description'),
            'description_max' => PartnerProfile::DESCRIPTION_MAX,
            'opening_date' => $field('opening_date') !== '' ? substr($field('opening_date'), 0, 10) : '',
            'siret_vat' => trim($field('siret') . ' / ' . $field('vat_id'), ' /'),
            'show_in_directory' => $field('show_in_directory') === '1',
            'switches' => $switches,
            'completion' => $this->profile->getCompletion($partner),
            'countries' => $countries,
        ];
    }
}
