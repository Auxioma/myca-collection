<?php

declare(strict_types=1);

namespace Myca\Dropship\Model\Resolver;

/** Mutation.mycaPartnerOrderRemoveModel — retire un modèle dans une couleur (toutes tailles). */
class RemoveModel extends AbstractOrderMutation
{
    protected function apply(array $args): ?string
    {
        $this->service->removeModel((int) ($args['product_id'] ?? 0), (int) ($args['color_id'] ?? 0));

        return null;
    }
}
