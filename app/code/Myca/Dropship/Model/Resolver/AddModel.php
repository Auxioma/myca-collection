<?php

declare(strict_types=1);

namespace Myca\Dropship\Model\Resolver;

/** Mutation.mycaPartnerOrderAddModel — étape 2 : un modèle dans une couleur, quantité par taille. */
class AddModel extends AbstractOrderMutation
{
    protected function apply(array $args): ?string
    {
        $sizes = [];
        foreach ((array) ($args['sizes'] ?? []) as $row) {
            $sizes[(int) ($row['size_id'] ?? 0)] = (int) ($row['qty'] ?? 0);
        }
        $this->service->addModel((int) ($args['product_id'] ?? 0), (int) ($args['color_id'] ?? 0), $sizes);

        return (string) __('Ajouté à la commande.');
    }
}
