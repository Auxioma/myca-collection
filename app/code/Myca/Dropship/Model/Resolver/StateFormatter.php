<?php

declare(strict_types=1);

namespace Myca\Dropship\Model\Resolver;

use Myca\Dropship\Model\OrderRules;

/**
 * Adapte l'état de PartnerOrderService::getState() au schéma GraphQL (le destinataire devient un objet typé).
 */
class StateFormatter
{
    /**
     * @param array<string, mixed> $state
     * @return array<string, mixed>
     */
    public function format(array $state): array
    {
        $recipient = $state['recipient'] ?? null;
        if (is_array($recipient)) {
            $recipient = array_intersect_key($recipient, array_flip(OrderRules::RECIPIENT_FIELDS)) + array_fill_keys(OrderRules::RECIPIENT_FIELDS, '');
        }
        $state['recipient'] = $recipient;

        return $state;
    }
}
