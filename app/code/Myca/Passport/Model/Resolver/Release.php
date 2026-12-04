<?php

declare(strict_types=1);

namespace Myca\Passport\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Passport\Model\GraphQl\CustomerGuard;
use Myca\Passport\Model\PassportManagement;

/**
 * Mutation.mycaReleasePassport : retire un passeport de la liste du client connecté (et de la sienne seulement).
 */
class Release implements ResolverInterface
{
    public function __construct(
        private readonly CustomerGuard $guard,
        private readonly PassportManagement $passportManagement
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $customerId = $this->guard->requireCustomerId($context);
        $this->passportManagement->release($customerId, (int) ($args['id'] ?? 0));

        return ['success' => true, 'message' => (string) __('Le passeport est retiré de votre liste.'), 'token' => null];
    }
}
