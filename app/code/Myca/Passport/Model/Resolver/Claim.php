<?php

declare(strict_types=1);

namespace Myca\Passport\Model\Resolver;

use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Passport\Model\GraphQl\CustomerGuard;
use Myca\Passport\Model\PassportManagement;

/**
 * Mutation.mycaClaimPassport : enregistre un passeport dans le compte du client connecté.
 */
class Claim implements ResolverInterface
{
    public function __construct(
        private readonly CustomerGuard $guard,
        private readonly PassportManagement $passportManagement
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $customerId = $this->guard->requireCustomerId($context);
        try {
            $token = $this->passportManagement->claim($customerId, (string) ($args['code'] ?? ''));
        } catch (LocalizedException $e) {
            return ['success' => false, 'message' => $e->getMessage(), 'token' => null];
        }

        return ['success' => true, 'message' => (string) __('Le passeport est enregistré dans « Mes passeports MYCA ».'), 'token' => $token];
    }
}
