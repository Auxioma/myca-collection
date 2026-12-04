<?php

declare(strict_types=1);

namespace Myca\Passport\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Magento\Framework\HTTP\PhpEnvironment\RemoteAddress;
use Myca\Passport\Model\PassportManagement;

/**
 * Mutation.mycaRecordPassportScan : consultation anonyme (empreinte HMAC de l'adresse IP du visiteur, transmise par
 * le front dans X-Forwarded-For) et alerte de consultations inhabituelles.
 */
class RecordScan implements ResolverInterface
{
    public function __construct(
        private readonly PassportManagement $passportManagement,
        private readonly RemoteAddress $remoteAddress
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $passport = $this->passportManagement->resolve((string) ($args['token'] ?? ''));
        if ($passport === null) {
            return null;
        }
        $passportId = (int) $passport['passport_id'];
        $this->passportManagement->recordScan($passportId, (string) $this->remoteAddress->getRemoteAddress());

        return ['suspicious' => $this->passportManagement->getScanStats($passportId)['suspicious']];
    }
}
