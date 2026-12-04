<?php

declare(strict_types=1);

namespace Myca\Partner\Model\Resolver;

use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Exception\GraphQlInputException;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Partner\Model\PartnerManagement;

/**
 * Mutation.mycaPartnerSubmitApplication (P17, public) : mêmes contrôles que Controller\Candidature\Envoyer
 * (PartnerManagement::submitApplication) ; champ piège rempli = réponse de succès sans enregistrement.
 */
class SubmitApplication implements ResolverInterface
{
    public function __construct(private readonly PartnerManagement $partnerManagement)
    {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $input = (array) ($args['input'] ?? []);
        $message = (string) __(
            'Merci ! Votre candidature est enregistrée. Le Service Partenaire B2B vérifie vos informations et vous recontacte avant l’activation de votre compte.'
        );
        if (trim((string) ($input['company_website'] ?? '')) !== '') {
            return ['message' => $message];
        }
        unset($input['company_website']);
        try {
            $this->partnerManagement->submitApplication($input);
        } catch (LocalizedException $e) {
            throw new GraphQlInputException(__($e->getMessage()));
        }

        return ['message' => $message];
    }
}
