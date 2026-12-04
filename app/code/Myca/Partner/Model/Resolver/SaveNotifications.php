<?php

declare(strict_types=1);

namespace Myca\Partner\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Core\Model\CurrentCustomer;
use Myca\Partner\Model\GraphQl\PartnerAccess;
use Myca\Partner\Model\NotificationPreferences;
use Myca\Partner\Model\ResourceModel\Partner as PartnerResource;

/**
 * Mutation.mycaPartnerSaveNotifications (M26) : préférences de l'utilisateur connecté uniquement. Une notification
 * absente de la liste est désactivée, un code inconnu ignoré (même règle que Controller\Parametres\Save).
 */
class SaveNotifications implements ResolverInterface
{
    public function __construct(
        private readonly PartnerAccess $access,
        private readonly CurrentCustomer $currentCustomer,
        private readonly PartnerResource $partnerResource,
        private readonly NotificationPreferences $preferences,
        private readonly Settings $settings
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $partner = $this->access->requireActivePartner($context);
        $submitted = [];
        foreach ((array) ($args['notifications'] ?? []) as $item) {
            $submitted[(string) ($item['code'] ?? '')] = (bool) ($item['enabled'] ?? false);
        }
        $this->partnerResource->saveUserPreferences((int) $this->currentCustomer->getId(), $this->preferences->fromSubmitted($submitted));

        return $this->settings->build($partner);
    }
}
