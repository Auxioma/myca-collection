<?php

declare(strict_types=1);

namespace Myca\Dropship\Model\Resolver;

/** Mutation.mycaPartnerOrderSaveDelivery — étape 3 : destinataire final et prix de vente déclaré. */
class SaveDelivery extends AbstractOrderMutation
{
    protected function apply(array $args): ?string
    {
        $recipient = $args['recipient'] ?? null;
        $declared = trim(str_replace([' ', ','], ['', '.'], (string) ($args['declared_sale_amount'] ?? '')));
        $this->service->saveDelivery(is_array($recipient) ? $recipient : [], is_numeric($declared) ? (float) $declared : null);

        return (string) __('Livraison enregistrée.');
    }
}
