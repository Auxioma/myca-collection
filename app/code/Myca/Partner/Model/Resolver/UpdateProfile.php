<?php

declare(strict_types=1);

namespace Myca\Partner\Model\Resolver;

use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Exception\GraphQlInputException;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Core\Model\CurrentCustomer;
use Myca\Partner\Model\GraphQl\PartnerAccess;
use Myca\Partner\Model\PartnerProfile;

/**
 * Mutation.mycaPartnerUpdateProfile (M25) : le rôle « owner » est vérifié ici (PartnerProfile), jamais seulement
 * dans l'interface ; un collaborateur reçoit une erreur (catégorie graphql-input) avec le message.
 */
class UpdateProfile implements ResolverInterface
{
    public function __construct(
        private readonly PartnerAccess $access,
        private readonly PartnerProfile $profile,
        private readonly CurrentCustomer $currentCustomer,
        private readonly Profile $profileResolver
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $partner = $this->access->requireActivePartner($context);
        $customerId = (int) $this->currentCustomer->getId();
        if (!$this->profile->isOwner((int) $partner->getId(), $customerId)) {
            // Pas « graphql-authorization » : le front la lit comme un jeton expiré et renverrait à la connexion.
            throw new GraphQlInputException(__('Seul le titulaire du compte peut modifier le profil de la boutique.'));
        }
        try {
            $this->profile->save($partner, $customerId, (array) ($args['input'] ?? []));
        } catch (LocalizedException $e) {
            throw new GraphQlInputException(__($e->getMessage()));
        }

        return $this->profileResolver->build($partner);
    }
}
