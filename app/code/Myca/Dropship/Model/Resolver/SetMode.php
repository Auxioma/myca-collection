<?php

declare(strict_types=1);

namespace Myca\Dropship\Model\Resolver;

/** Mutation.mycaPartnerOrderSetMode — étape 1 : dropshipping ou achat de stock. */
class SetMode extends AbstractOrderMutation
{
    protected function apply(array $args): ?string
    {
        $this->service->setMode((string) ($args['mode'] ?? ''));

        return null;
    }
}
