<?php

declare(strict_types=1);

namespace Myca\Partner\Model;

use Magento\Directory\Model\AllowedCountries;
use Magento\Framework\Exception\LocalizedException;
use Myca\Partner\Api\Data\PartnerInterface;
use Myca\Partner\Api\PartnerRepositoryInterface;
use Myca\Partner\Model\ResourceModel\Partner as PartnerResource;

/**
 * M25 : enregistrement du profil boutique, commun à la page Hyvä (Controller\Profil\Save) et au front Next.js
 * (mutation mycaPartnerUpdateProfile). Seul le titulaire du compte (rôle « owner ») peut modifier le profil ;
 * n° partenaire, statut, SIRET et TVA restent contrôlés par MYCA.
 */
class PartnerProfile
{
    public const DESCRIPTION_MAX = 500;

    /** Interrupteurs « Paramètres de la boutique » (colonnes 0/1 de myca_partner). */
    public const SWITCHES = [
        'notify_new_collections' => 'Recevoir les nouvelles collections',
        'notify_promotions' => 'Recevoir les promotions partenaires',
        'allow_contact' => 'Être contacté par l’équipe MYCA',
        'hide_contact_details' => 'Masquer mes coordonnées aux autres partenaires',
    ];

    /** Champs pris en compte pour la jauge « Profil complété ». */
    public const COMPLETION_FIELDS = ['company_name', 'description', 'street', 'postcode', 'city', 'country_id', 'phone', 'email', 'logo'];

    public function __construct(
        private readonly PartnerRepositoryInterface $partnerRepository,
        private readonly PartnerResource $partnerResource,
        private readonly AllowedCountries $allowedCountries
    ) {
    }

    public function isOwner(int $partnerId, int $customerId): bool
    {
        return $this->partnerResource->getUserRole($partnerId, $customerId) === PartnerManagement::ROLE_OWNER;
    }

    /**
     * @param array<string, mixed> $input champs du formulaire (company_name, description, street…, interrupteurs)
     * @throws LocalizedException titulaire requis ou saisie invalide
     */
    public function save(PartnerInterface $partner, int $customerId, array $input): void
    {
        if (!$this->isOwner((int) $partner->getId(), $customerId)) {
            throw new LocalizedException(__('Seul le titulaire du compte peut modifier le profil de la boutique.'));
        }
        /** @var Partner $partner */
        $partner->addData($this->collect($input));
        $this->partnerRepository->save($partner);
    }

    /**
     * Pourcentage de complétion du profil (0–100).
     */
    public function getCompletion(PartnerInterface $partner): int
    {
        if (!$partner instanceof \Magento\Framework\DataObject) {
            return 0;
        }
        $filled = count(array_filter(
            self::COMPLETION_FIELDS,
            static fn (string $name) => (string) $partner->getData($name) !== ''
        ));

        return (int) round($filled / count(self::COMPLETION_FIELDS) * 100);
    }

    /**
     * @param array<string, mixed> $input
     * @return array<string, string|int|null>
     * @throws LocalizedException
     */
    public function collect(array $input): array
    {
        $text = static fn (string $field, int $max) => mb_substr(trim((string) ($input[$field] ?? '')), 0, $max);

        $name = $text('company_name', 255);
        if ($name === '') {
            throw new LocalizedException(__('Le nom de la boutique est obligatoire.'));
        }
        $description = trim((string) ($input['description'] ?? ''));
        if (mb_strlen($description) > self::DESCRIPTION_MAX) {
            throw new LocalizedException(__('La présentation ne doit pas dépasser %1 caractères.', self::DESCRIPTION_MAX));
        }
        $email = $text('email', 255);
        if ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            throw new LocalizedException(__('L’adresse e-mail de la boutique n’est pas valide.'));
        }
        $phone = $text('phone', 32);
        if ($phone !== '' && !preg_match('/^\+?[0-9 .()-]{6,}$/', $phone)) {
            throw new LocalizedException(__('Le numéro de téléphone n’est pas valide.'));
        }
        $country = strtoupper($text('country_id', 2));
        if ($country !== '' && !in_array($country, $this->allowedCountries->getAllowedCountries(), true)) {
            throw new LocalizedException(__('Ce pays n’est pas proposé.'));
        }
        $opening = $text('opening_date', 10);
        if ($opening !== '' && \DateTimeImmutable::createFromFormat('!Y-m-d', $opening) === false) {
            throw new LocalizedException(__('La date d’ouverture n’est pas valide.'));
        }

        $data = [
            'company_name' => $name,
            'description' => $description === '' ? null : $description,
            'street' => $text('street', 255) ?: null,
            'postcode' => $text('postcode', 16) ?: null,
            'city' => $text('city', 128) ?: null,
            'country_id' => $country ?: null,
            'phone' => $phone ?: null,
            'email' => $email ?: null,
            'opening_date' => $opening ?: null,
            'show_in_directory' => (int) (bool) ($input['show_in_directory'] ?? false),
        ];
        foreach (array_keys(self::SWITCHES) as $switch) {
            $data[$switch] = (int) (bool) ($input[$switch] ?? false);
        }

        return $data;
    }
}
