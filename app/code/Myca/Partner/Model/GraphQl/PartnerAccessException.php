<?php

declare(strict_types=1);

namespace Myca\Partner\Model\GraphQl;

use Magento\Framework\GraphQl\Exception\GraphQlAuthorizationException;

/**
 * Client bien connecté mais sans partenaire actif. Catégorie distincte de « graphql-authorization »
 * pour que le front ne la confonde pas avec un jeton expiré (qui ramène à la connexion).
 */
class PartnerAccessException extends GraphQlAuthorizationException
{
    public const CATEGORY = 'myca-partner-access';

    public function getCategory(): string
    {
        return self::CATEGORY;
    }
}
