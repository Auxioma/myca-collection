<?php

declare(strict_types=1);

namespace Myca\Partner\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Partner\Model\GraphQl\PartnerAccess;
use Myca\Partner\ViewModel\PartnerSpace as Space;

/**
 * Query.mycaPartnerSpace : identité de la boutique pour la coque de l'espace partenaire (menu, bandeau, pied).
 */
class PartnerSpace implements ResolverInterface
{
    public function __construct(
        private readonly PartnerAccess $access,
        private readonly Space $space
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $partner = $this->access->requireActivePartner($context);

        return [
            'code' => $partner->getCode(),
            'company_name' => $partner->getCompanyName(),
            'status' => $partner->getStatus(),
            'sales_modes' => $partner->getSalesModes(),
            'logo_url' => $this->space->getLogoUrl() ?: null,
            'customer_name' => $this->space->getCustomerName(),
            'is_owner' => $this->space->isOwner(),
            'contact' => [
                'hours' => $this->space->getContact('hours'),
                'phone' => $this->space->getContact('phone'),
                'email' => $this->space->getContact('email'),
            ],
        ];
    }
}
