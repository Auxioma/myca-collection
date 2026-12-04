<?php

declare(strict_types=1);

namespace Myca\Partner\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Core\Model\CurrentCustomer;
use Myca\Partner\Api\Data\PartnerInterface;
use Myca\Partner\Model\GraphQl\PartnerAccess;
use Myca\Partner\ViewModel\PartnerSpace;

/**
 * Query.mycaPartnerSettings (M26, settings.phtml) : paramètres généraux (lecture), notifications de l'utilisateur
 * connecté et équipe de la boutique (ajout / retrait d'utilisateurs : par le Service Partenaire).
 */
class Settings implements ResolverInterface
{
    private const ROLES = ['owner' => 'Titulaire', 'staff' => 'Collaborateur'];

    public function __construct(
        private readonly PartnerAccess $access,
        private readonly PartnerSpace $space,
        private readonly CurrentCustomer $currentCustomer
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
        $line = static fn (string $label, string $value) => [
            'label' => $label, 'value' => $value, 'icon' => null, 'tone' => null, 'emphasis' => false, 'separated' => false, 'variation' => null,
        ];
        $notifications = [];
        foreach ($this->space->getNotificationPreferences() as $code => $preference) {
            $notifications[] = ['code' => $code, 'label' => $preference['label'], 'enabled' => $preference['enabled']];
        }
        $customerId = (int) $this->currentCustomer->getId();
        $users = [];
        foreach ($this->space->getUsers() as $user) {
            $name = trim($user['firstname'] . ' ' . $user['lastname']);
            $users[] = [
                'name' => $name,
                'initials' => $this->space->initials($name),
                'email' => $user['email'],
                'role' => ['label' => (string) __(self::ROLES[$user['role']] ?? $user['role']), 'tone' => 'neutral'],
                'status' => ['label' => (string) __('Actif'), 'tone' => 'success'],
                'is_current' => $user['customer_id'] === $customerId,
            ];
        }

        return [
            'is_owner' => $this->space->isOwner(),
            'general' => [
                $line((string) __('Nom de la boutique'), $partner->getCompanyName()),
                $line((string) __('N° de partenaire'), $partner->getCode()),
                $line((string) __('Langue de l’interface'), (string) __('Français')),
                $line((string) __('Devise'), (string) __('Euro (€)')),
            ],
            'notifications' => $notifications,
            'users' => $users,
        ];
    }
}
