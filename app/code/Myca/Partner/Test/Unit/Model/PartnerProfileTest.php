<?php

declare(strict_types=1);

namespace Myca\Partner\Test\Unit\Model;

use Magento\Directory\Model\AllowedCountries;
use Magento\Framework\Exception\LocalizedException;
use Myca\Partner\Api\PartnerRepositoryInterface;
use Myca\Partner\Model\NotificationPreferences;
use Myca\Partner\Model\Partner;
use Myca\Partner\Model\PartnerProfile;
use Myca\Partner\Model\ResourceModel\Partner as PartnerResource;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

class PartnerProfileTest extends TestCase
{
    private PartnerRepositoryInterface&MockObject $repository;
    private PartnerResource&MockObject $resource;
    private PartnerProfile $profile;

    protected function setUp(): void
    {
        $this->repository = $this->createMock(PartnerRepositoryInterface::class);
        $this->resource = $this->createMock(PartnerResource::class);
        $countries = $this->createStub(AllowedCountries::class);
        $countries->method('getAllowedCountries')->willReturn(['FR', 'BE']);
        $this->profile = new PartnerProfile($this->repository, $this->resource, $countries);
    }

    public function testStaffCannotSave(): void
    {
        $partner = $this->createMock(Partner::class);
        $partner->method('getId')->willReturn(7);
        $this->resource->method('getUserRole')->with(7, 42)->willReturn('staff');
        $this->repository->expects($this->never())->method('save');

        $this->expectException(LocalizedException::class);
        $this->profile->save($partner, 42, ['company_name' => 'Pirate']);
    }

    public function testOwnerSavesNormalizedData(): void
    {
        $partner = $this->createMock(Partner::class);
        $partner->method('getId')->willReturn(7);
        $this->resource->method('getUserRole')->willReturn('owner');
        $partner->expects($this->once())->method('addData')->with($this->callback(
            static fn (array $data) => $data['company_name'] === 'Boutique' && $data['country_id'] === 'BE'
                && $data['street'] === null && $data['allow_contact'] === 1 && $data['notify_promotions'] === 0
        ));
        $this->repository->expects($this->once())->method('save');

        $this->profile->save($partner, 42, ['company_name' => ' Boutique ', 'country_id' => 'be', 'allow_contact' => true]);
    }

    public function testValidation(): void
    {
        foreach ([['company_name' => ''], ['company_name' => 'A', 'email' => 'x'], ['company_name' => 'A', 'country_id' => 'US'],
            ['company_name' => 'A', 'opening_date' => '12/04/2026'], ['company_name' => 'A', 'description' => str_repeat('a', 501)]] as $input) {
            try {
                $this->profile->collect($input);
                $this->fail('Saisie acceptée : ' . json_encode($input));
            } catch (LocalizedException) {
                $this->addToAssertionCount(1);
            }
        }
    }

    public function testNotificationsFromSubmitted(): void
    {
        $values = (new NotificationPreferences())->fromSubmitted(['new_orders' => true, 'unknown' => true, 'shipping' => false]);
        $this->assertTrue($values['new_orders']);
        $this->assertFalse($values['shipping']);
        $this->assertFalse($values['weekly_summary']);
        $this->assertArrayNotHasKey('unknown', $values);
    }
}
